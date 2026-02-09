export const ORACLE_UPDATE_CODE = `use anchor_lang::prelude::*;

#[program]
pub mod nav_oracle {
    use super::*;

    /// 更新 NAV 价格 - 需要多签验证
    pub fn update_nav(
        ctx: Context<UpdateNav>,
        new_price: u64,       // 新 NAV 价格 (6位小数)
        timestamp: i64,       // 数据源时间戳
        signatures: Vec<[u8; 64]>, // Oracle 节点签名
    ) -> Result<()> {
        let oracle = &mut ctx.accounts.oracle_state;
        let clock = Clock::get()?;

        // 1. 验证签名数量 >= 阈值 (3/5)
        require!(
            signatures.len() >= oracle.min_signers as usize,
            OracleError::InsufficientSigners
        );

        // 2. 验证每个签名的有效性
        for (i, sig) in signatures.iter().enumerate() {
            let signer = &oracle.authorized_signers[i];
            verify_ed25519_signature(
                signer, &new_price.to_le_bytes(), sig
            )?;
        }

        // 3. 心跳检查 - 数据不能太旧
        let staleness = clock.unix_timestamp - timestamp;
        require!(
            staleness <= oracle.max_staleness,
            OracleError::StaleData
        );

        // 4. 价格偏差检查 - 防止操纵
        let deviation = calculate_deviation(
            oracle.current_price, new_price
        );
        require!(
            deviation <= oracle.max_deviation_bps,
            OracleError::ExcessiveDeviation
        );

        // 5. 更新状态
        oracle.previous_price = oracle.current_price;
        oracle.current_price = new_price;
        oracle.last_update = clock.unix_timestamp;
        oracle.update_count += 1;

        emit!(NavUpdated {
            price: new_price,
            timestamp: clock.unix_timestamp,
            signers_count: signatures.len() as u8,
        });

        Ok(())
    }
}`;

export const TRANSFER_HOOK_CODE = `use anchor_lang::prelude::*;
use spl_transfer_hook_interface::instruction::ExecuteInstruction;

#[program]
pub mod compliance_hook {
    use super::*;

    /// Transfer Hook - 每次 RWA Token 转账时自动调用
    pub fn transfer_hook(
        ctx: Context<TransferHook>,
        amount: u64,
    ) -> Result<()> {
        let whitelist = &ctx.accounts.whitelist;
        let destination = &ctx.accounts.destination_authority;

        // Step 1: 白名单检查
        let entry = whitelist.find_entry(
            destination.key()
        );
        require!(
            entry.is_some(),
            ComplianceError::NotWhitelisted
        );
        let entry = entry.unwrap();

        // Step 2: KYC 等级验证
        require!(
            entry.kyc_level >= KycLevel::Accredited,
            ComplianceError::InsufficientKyc
        );

        // Step 3: 制裁名单检查
        require!(
            !SANCTIONED_JURISDICTIONS.contains(
                &entry.jurisdiction
            ),
            ComplianceError::SanctionedJurisdiction
        );

        // Step 4: 转账限额检查
        let daily_volume = get_daily_volume(
            destination.key()
        )?;
        require!(
            daily_volume + amount <= entry.daily_limit,
            ComplianceError::DailyLimitExceeded
        );

        msg!("Transfer approved: {} tokens to {}",
            amount, destination.key());
        Ok(())
    }
}

/// Token-2022 Transfer Hook 接口
#[derive(Accounts)]
pub struct TransferHook<'info> {
    #[account(token::mint = mint)]
    pub source_token: InterfaceAccount<'info, TokenAccount>,
    pub mint: InterfaceAccount<'info, Mint>,
    #[account(token::mint = mint)]
    pub destination_token: InterfaceAccount<'info, TokenAccount>,
    pub destination_authority: AccountInfo<'info>,
    /// 链上白名单 PDA
    #[account(seeds = [b"whitelist"], bump)]
    pub whitelist: Account<'info, Whitelist>,
}`;

export const ORACLE_STATE_CODE = `/// Oracle 状态账户
#[account]
pub struct OracleState {
    pub authority: Pubkey,           // 管理员
    pub current_price: u64,          // 当前 NAV (6位小数)
    pub previous_price: u64,         // 上一次 NAV
    pub last_update: i64,            // 最后更新时间
    pub update_count: u64,           // 更新次数
    pub min_signers: u8,             // 最少签名数 (3)
    pub max_staleness: i64,          // 最大数据延迟 (秒)
    pub max_deviation_bps: u16,      // 最大偏差 (基点)
    pub authorized_signers: Vec<Pubkey>, // 授权签名者
}

#[error_code]
pub enum OracleError {
    #[msg("签名数量不足")]
    InsufficientSigners,
    #[msg("数据已过期")]
    StaleData,
    #[msg("价格偏差过大")]
    ExcessiveDeviation,
    #[msg("无效签名")]
    InvalidSignature,
}`;
