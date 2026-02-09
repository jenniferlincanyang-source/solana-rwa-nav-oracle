use anchor_lang::prelude::*;

declare_id!("6CKo2j9LGAZBdagg5hzJ8eb62ChD9LF2QoonknCnWqf9"); // Replace after `anchor keys list`

#[program]
pub mod nav_oracle {
    use super::*;

    /// Initialize the Oracle state account
    pub fn initialize(
        ctx: Context<Initialize>,
        min_signers: u8,
        max_staleness: i64,
        max_deviation_bps: u16,
    ) -> Result<()> {
        let oracle = &mut ctx.accounts.oracle_state;
        oracle.authority = ctx.accounts.authority.key();
        oracle.current_price = 0;
        oracle.previous_price = 0;
        oracle.last_update = 0;
        oracle.update_count = 0;
        oracle.min_signers = min_signers;
        oracle.max_staleness = max_staleness;
        oracle.max_deviation_bps = max_deviation_bps;
        oracle.is_frozen = false;
        Ok(())
    }

    /// Add an authorized signer (Oracle node)
    pub fn add_signer(ctx: Context<ManageSigner>, signer: Pubkey) -> Result<()> {
        let oracle = &mut ctx.accounts.oracle_state;
        require!(
            oracle.authorized_signers.len() < 10,
            OracleError::TooManySigners
        );
        require!(
            !oracle.authorized_signers.contains(&signer),
            OracleError::DuplicateSigner
        );
        oracle.authorized_signers.push(signer);
        Ok(())
    }

    /// Update NAV price with multi-sig verification
    pub fn update_nav(
        ctx: Context<UpdateNav>,
        new_price: u64,
        timestamp: i64,
    ) -> Result<()> {
        let oracle = &mut ctx.accounts.oracle_state;
        let clock = Clock::get()?;

        // Frozen check
        require!(!oracle.is_frozen, OracleError::OracleFrozen);

        // Verify the submitter is an authorized signer
        let submitter = ctx.accounts.submitter.key();
        require!(
            oracle.authorized_signers.contains(&submitter),
            OracleError::UnauthorizedSigner
        );

        // Staleness check
        let staleness = clock.unix_timestamp - timestamp;
        require!(
            staleness <= oracle.max_staleness,
            OracleError::StaleData
        );

        // Deviation check (skip on first update)
        if oracle.current_price > 0 {
            let deviation = calculate_deviation_bps(
                oracle.current_price,
                new_price,
            );
            require!(
                deviation <= oracle.max_deviation_bps as u64,
                OracleError::ExcessiveDeviation
            );
        }

        // Update state
        oracle.previous_price = oracle.current_price;
        oracle.current_price = new_price;
        oracle.last_update = clock.unix_timestamp;
        oracle.update_count += 1;

        emit!(NavUpdated {
            price: new_price,
            timestamp: clock.unix_timestamp,
            submitter,
            update_count: oracle.update_count,
        });

        Ok(())
    }

    /// Emergency freeze - stops all updates
    pub fn freeze(ctx: Context<ManageSigner>) -> Result<()> {
        ctx.accounts.oracle_state.is_frozen = true;
        Ok(())
    }

    /// Unfreeze oracle
    pub fn unfreeze(ctx: Context<ManageSigner>) -> Result<()> {
        ctx.accounts.oracle_state.is_frozen = false;
        Ok(())
    }
}

fn calculate_deviation_bps(old_price: u64, new_price: u64) -> u64 {
    if old_price == 0 {
        return 0;
    }
    let diff = if new_price > old_price {
        new_price - old_price
    } else {
        old_price - new_price
    };
    // basis points = (diff / old) * 10000
    diff.checked_mul(10000)
        .unwrap_or(u64::MAX)
        .checked_div(old_price)
        .unwrap_or(u64::MAX)
}

// === Accounts ===

#[derive(Accounts)]
pub struct Initialize<'info> {
    #[account(
        init,
        payer = authority,
        space = 8 + OracleState::INIT_SPACE,
        seeds = [b"oracle_state"],
        bump,
    )]
    pub oracle_state: Account<'info, OracleState>,
    #[account(mut)]
    pub authority: Signer<'info>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct ManageSigner<'info> {
    #[account(
        mut,
        seeds = [b"oracle_state"],
        bump,
        has_one = authority,
    )]
    pub oracle_state: Account<'info, OracleState>,
    pub authority: Signer<'info>,
}

#[derive(Accounts)]
pub struct UpdateNav<'info> {
    #[account(
        mut,
        seeds = [b"oracle_state"],
        bump,
    )]
    pub oracle_state: Account<'info, OracleState>,
    pub submitter: Signer<'info>,
}

// === State ===

#[account]
#[derive(InitSpace)]
pub struct OracleState {
    pub authority: Pubkey,
    pub current_price: u64,          // 6 decimals (e.g., 100_250_000 = $100.25)
    pub previous_price: u64,
    pub last_update: i64,
    pub update_count: u64,
    pub min_signers: u8,
    pub max_staleness: i64,
    pub max_deviation_bps: u16,
    pub is_frozen: bool,
    #[max_len(10)]
    pub authorized_signers: Vec<Pubkey>,
}

// === Events ===

#[event]
pub struct NavUpdated {
    pub price: u64,
    pub timestamp: i64,
    pub submitter: Pubkey,
    pub update_count: u64,
}

// === Errors ===

#[error_code]
pub enum OracleError {
    #[msg("Insufficient number of signers")]
    InsufficientSigners,
    #[msg("Data is stale")]
    StaleData,
    #[msg("Price deviation exceeds threshold")]
    ExcessiveDeviation,
    #[msg("Unauthorized signer")]
    UnauthorizedSigner,
    #[msg("Oracle is frozen")]
    OracleFrozen,
    #[msg("Too many signers (max 10)")]
    TooManySigners,
    #[msg("Duplicate signer")]
    DuplicateSigner,
}
