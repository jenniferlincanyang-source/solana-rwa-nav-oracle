use anchor_lang::prelude::*;

declare_id!("EAFQYewKoKB3JzfoKV1jkQJ1LYvyeeqVoTTiEoYgNvPo"); // Replace after `anchor keys list`

#[program]
pub mod compliance_hook {
    use super::*;

    /// Initialize the whitelist account
    pub fn initialize(ctx: Context<InitializeWhitelist>) -> Result<()> {
        let wl = &mut ctx.accounts.whitelist;
        wl.authority = ctx.accounts.authority.key();
        wl.entries = Vec::new();
        Ok(())
    }

    /// Add address to whitelist with KYC info
    pub fn add_to_whitelist(
        ctx: Context<ManageWhitelist>,
        address: Pubkey,
        kyc_level: u8,
        jurisdiction: [u8; 2],  // ISO 3166-1 alpha-2
        daily_limit: u64,
    ) -> Result<()> {
        let wl = &mut ctx.accounts.whitelist;
        require!(
            wl.entries.len() < 100,
            ComplianceError::WhitelistFull
        );
        require!(
            !wl.entries.iter().any(|e| e.address == address),
            ComplianceError::AlreadyWhitelisted
        );

        wl.entries.push(WhitelistEntry {
            address,
            kyc_level,
            jurisdiction,
            daily_limit,
            daily_volume: 0,
            last_reset: Clock::get()?.unix_timestamp,
            is_active: true,
        });

        emit!(WhitelistUpdated {
            address,
            action: "added".to_string(),
        });

        Ok(())
    }

    /// Remove address from whitelist
    pub fn remove_from_whitelist(
        ctx: Context<ManageWhitelist>,
        address: Pubkey,
    ) -> Result<()> {
        let wl = &mut ctx.accounts.whitelist;
        let idx = wl.entries.iter().position(|e| e.address == address);
        require!(idx.is_some(), ComplianceError::NotWhitelisted);
        wl.entries.remove(idx.unwrap());

        emit!(WhitelistUpdated {
            address,
            action: "removed".to_string(),
        });

        Ok(())
    }

    /// Transfer Hook — called automatically on every RWA token transfer
    /// This is the Token-2022 Transfer Hook interface
    pub fn transfer_hook(
        ctx: Context<TransferHook>,
        amount: u64,
    ) -> Result<()> {
        let wl = &ctx.accounts.whitelist;
        let dest = ctx.accounts.destination_authority.key();

        // Step 1: Whitelist check
        let entry = wl.entries.iter().find(|e| e.address == dest);
        require!(entry.is_some(), ComplianceError::NotWhitelisted);
        let entry = entry.unwrap();

        // Step 2: Active check
        require!(entry.is_active, ComplianceError::AccountSuspended);

        // Step 3: KYC level check (>= 2 = Accredited)
        require!(
            entry.kyc_level >= 2,
            ComplianceError::InsufficientKyc
        );

        // Step 4: Sanctions check
        let sanctioned: [[u8; 2]; 4] = [
            *b"KP", *b"IR", *b"CU", *b"SY",
        ];
        require!(
            !sanctioned.contains(&entry.jurisdiction),
            ComplianceError::SanctionedJurisdiction
        );

        // Step 5: Daily limit check
        require!(
            entry.daily_volume + amount <= entry.daily_limit,
            ComplianceError::DailyLimitExceeded
        );

        msg!(
            "Compliance check passed: {} tokens to {}",
            amount,
            dest
        );

        Ok(())
    }
}

// === Accounts ===

#[derive(Accounts)]
pub struct InitializeWhitelist<'info> {
    #[account(
        init,
        payer = authority,
        space = 8 + Whitelist::INIT_SPACE,
        seeds = [b"whitelist"],
        bump,
    )]
    pub whitelist: Account<'info, Whitelist>,
    #[account(mut)]
    pub authority: Signer<'info>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct ManageWhitelist<'info> {
    #[account(
        mut,
        seeds = [b"whitelist"],
        bump,
        has_one = authority,
    )]
    pub whitelist: Account<'info, Whitelist>,
    pub authority: Signer<'info>,
}

#[derive(Accounts)]
pub struct TransferHook<'info> {
    /// CHECK: Source token account
    pub source_token: AccountInfo<'info>,
    /// CHECK: Mint
    pub mint: AccountInfo<'info>,
    /// CHECK: Destination token account
    pub destination_token: AccountInfo<'info>,
    /// CHECK: Destination authority
    pub destination_authority: AccountInfo<'info>,
    /// CHECK: Extra account meta list
    pub extra_account_meta_list: AccountInfo<'info>,
    #[account(seeds = [b"whitelist"], bump)]
    pub whitelist: Account<'info, Whitelist>,
}

// === State ===

#[account]
#[derive(InitSpace)]
pub struct Whitelist {
    pub authority: Pubkey,
    #[max_len(100)]
    pub entries: Vec<WhitelistEntry>,
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, InitSpace)]
pub struct WhitelistEntry {
    pub address: Pubkey,
    pub kyc_level: u8,          // 0=None, 1=Basic, 2=Accredited
    pub jurisdiction: [u8; 2],  // ISO country code
    pub daily_limit: u64,       // Max daily transfer amount
    pub daily_volume: u64,      // Current day volume
    pub last_reset: i64,        // Last daily reset timestamp
    pub is_active: bool,
}

// === Events ===

#[event]
pub struct WhitelistUpdated {
    pub address: Pubkey,
    pub action: String,
}

// === Errors ===

#[error_code]
pub enum ComplianceError {
    #[msg("Address not in whitelist")]
    NotWhitelisted,
    #[msg("Insufficient KYC level")]
    InsufficientKyc,
    #[msg("Sanctioned jurisdiction")]
    SanctionedJurisdiction,
    #[msg("Daily transfer limit exceeded")]
    DailyLimitExceeded,
    #[msg("Account is suspended")]
    AccountSuspended,
    #[msg("Address already whitelisted")]
    AlreadyWhitelisted,
    #[msg("Whitelist is full (max 100)")]
    WhitelistFull,
}
