# Solana RWA 项目：NAV 更新机制与合规网关设计

## 一、NAV Oracle 工作原理

### 1.1 角色与数据流

- **Off-chain Valuator**：持牌/授权机构，每日根据美债市场数据计算 RWA 资产池的 NAV（Net Asset Value）。
- **Signer(s)**：使用多签或门限签名对 `(nav_value, timestamp, nonce)` 等 payload 签名，确保数据不可伪造。
- **Oracle Program**：Solana 上的程序，接收已签名的 NAV 数据，验证签名与时效性后更新程序状态（如 PDA 内的 `current_nav`、`last_updated`）。
- **RWA Token / Vault**：读取 Oracle 提供的 `current_nav`，用于赎回/申购时的定价（例如 1 share = nav_per_share）。

### 1.2 核心数据结构（示意）

```text
// Oracle 接受的 payload（链下构造）
NAVReport = {
  nav_per_share: u64,      // 精度固定的 NAV（如 1e9）
  timestamp: i64,          // Unix 时间戳
  nonce: u64,              // 防重放
  asset_id: [u8; 32],      // 对应 RWA 池/产品 ID
}

// 链上存储（PDA）
OracleState = {
  current_nav: u64,
  last_updated: i64,
  last_nonce: u64,
  min_required_signatures: u8,
  allowed_signers: [Pubkey; N],
}
```

### 1.3 防止预言机喂价攻击与延迟

| 风险 | 措施 |
|------|------|
| **伪造/篡改喂价** | 仅接受「授权 signer 集合」对 `NAVReport` 的 Ed25519 签名；合约侧验证 `signature.verify(message, signer_pubkey)`，且 `signer_pubkey ∈ allowed_signers`。 |
| **重放旧价格** | 在 payload 中带 `nonce` 和 `timestamp`；链上状态保存 `last_nonce`/`last_updated`，要求 `nonce > last_nonce` 且 `timestamp` 在合理窗口内（如 24h），拒绝过期或重复的 report。 |
| **延迟/陈旧数据** | 设置 `max_staleness`（如 25 小时）；若 `clock.unix_timestamp - last_updated > max_staleness`，则赎回/申购等依赖 NAV 的指令一律 revert，迫使及时更新。 |
| **单点作恶** | 采用多签（M-of-N）：只有收集到 ≥ M 个不同 allowed signer 的签名才更新 NAV；M 和 N 由治理或部署时设定。 |
| **抢跑/MEV** | 对时间窗口和 nonce 的严格校验可限制「用旧 report 抢跑」；敏感操作可配合限价或延迟执行（视产品设计）。 |

综上：**只有“在时间窗口内、nonce 递增、且由授权多签签名的 NAVReport”才会被写入链上**，从而在机制上防止伪造与明显延迟。

---

## 二、Compliance Gateway 逻辑（代码层级拦截）

### 2.1 目标

当**非白名单地址**尝试**接收** RWA 代币（例如通过 transfer、mint 到该地址、或 redeem 到该地址）时，智能合约必须在**指令执行路径上**直接拦截，不允许转账/铸造完成。

### 2.2 实现层级

- **在 Token Program 之上的 RWA 封装层做校验**（推荐）：Solana 上 SPL Token 本身无白名单，因此 RWA 项目通常用「自定义 Program」封装铸造/转账/赎回。所有「会向某地址增加余额」的指令（mint、transfer、transfer_checked、redeem 等）都先经过该 Program，在**任何 token 状态变更之前**做白名单检查。
- **校验时机**：在 CPI 调用 `mint_to` / `transfer` 之前，根据「接收方地址」查询合规白名单（如 PDA：`[b"whitelist", recipient]` 或全局 Set/Account）；若不在白名单则立即 `return Err(ComplianceError::RecipientNotAllowed.into())`，不执行后续 CPI。

### 2.3 白名单存储（示意）

```text
// 白名单 PDA：是否允许某地址接收 RWA
WhitelistEntry = PDA(seeds = [b"whitelist", recipient_pubkey])
  - allowed: bool
  - level: u8 (可选：KYC 等级等)

// 或全局 Set 存于 Program 的 config account
Config = {
  whitelist_root: Option<Pubkey>,  // Merkle root 等
  ...
}
```

### 2.4 典型指令伪代码（拦截逻辑）

```rust
// 以 transfer 为例
fn transfer_rwa(ctx: Context<TransferRwa>, amount: u64) -> Result<()> {
  let recipient = ctx.accounts.recipient.key();
  let whitelist = &ctx.accounts.whitelist;  // 白名单 PDA 或 account

  // 代码层级拦截：接收方必须白名单
  require!(whitelist.is_allowed(recipient), ComplianceError::RecipientNotAllowed);

  // 可选：发送方若为 program 控制的 vault，也做 sender 侧检查
  token::transfer(ctx.accounts.transfer_ctx(), amount)?;
  Ok(())
}

// mint 同理：mint 的 target 必须是白名单
fn mint_rwa(ctx: Context<MintRwa>, amount: u64) -> Result<()> {
  let target = ctx.accounts.target.key();
  require!(ctx.accounts.whitelist.is_allowed(target), ComplianceError::RecipientNotAllowed);
  token::mint_to(ctx.accounts.mint_ctx(), amount)?;
  Ok(())
}
```

### 2.5 小结

- **拦截点**：所有「会导致某地址 RWA 余额增加」的 instruction 入口。
- **判断依据**：接收方（及必要时发送方）是否在链上白名单中。
- **结果**：未通过则 `return Err(...)`，不执行任何 token 状态变更，实现**代码层级**的 Compliance Gateway。

---

## 三、闭环流程图：线下估值 → 签名 → 链上验证 → 状态更新

见下一节「可交互前端」中的流程图；文字版概括如下：

1. **线下估值**：Valuator 获取美债价格，计算 NAV，构造 `NAVReport`。
2. **数据签名**：M-of-N 个授权 signer 对 report 签名，汇总签名与 payload。
3. **链上提交**：任何人可提交已签名的 report 到 Oracle Program。
4. **合约验证**：Program 校验签名集合、nonce、timestamp、staleness；通过则更新 PDA 中的 `current_nav`、`last_updated`、`last_nonce`。
5. **状态更新**：RWA Vault/Token 逻辑读取最新 NAV，用于申购/赎回定价；若 NAV 过期则拒绝依赖 NAV 的操作。
6. **合规检查**：在 transfer/mint/redeem 路径上，Compliance Gateway 检查接收方白名单，不通过则拒绝。

以上形成从「线下数据」到「链上可信状态」再到「业务与合规使用」的闭环。
