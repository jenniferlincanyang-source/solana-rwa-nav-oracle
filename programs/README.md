# Solana Programs — 部署指南

## 前置要求

```bash
# 1. 安装 Rust
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh

# 2. 安装 Solana CLI
sh -c "$(curl -sSfL https://release.anza.xyz/stable/install)"

# 3. 安装 Anchor CLI
cargo install --git https://github.com/coral-xyz/anchor avm --force
avm install 0.30.1
avm use 0.30.1
```

## 配置 Devnet

```bash
# 切换到 devnet
solana config set --url devnet

# 创建钱包（如果没有）
solana-keygen new

# 领取 devnet SOL
solana airdrop 2
```

## 部署 Oracle 合约

```bash
cd programs

# 生成 Program ID
anchor keys list
# 将输出的 Program ID 替换到:
# 1. programs/nav-oracle/src/lib.rs 中的 declare_id!()
# 2. programs/Anchor.toml 中的 [programs.devnet]
# 3. 前端 .env.local 中的 NEXT_PUBLIC_ORACLE_PROGRAM_ID

# 构建
anchor build

# 部署
anchor deploy --program-name nav_oracle
```

## 部署 Compliance Hook 合约

```bash
# 同样替换 Program ID 后
anchor deploy --program-name compliance_hook
```

## 初始化 Oracle

部署后需要调用 `initialize` 指令：

```bash
# 使用 Anchor 测试脚本或 CLI
anchor test --skip-local-validator
```

或者通过前端连接钱包后操作。

## 前端配置

将 Program ID 填入 `.env.local`：

```env
NEXT_PUBLIC_ORACLE_PROGRAM_ID=<your_oracle_program_id>
NEXT_PUBLIC_COMPLIANCE_PROGRAM_ID=<your_compliance_program_id>
```

重启 dev server 后，Header 中的 Devnet 状态会显示 "Program Live"。

## 合约架构

### nav-oracle
- `initialize` — 创建 Oracle 状态 PDA
- `add_signer` — 添加授权 Oracle 节点
- `update_nav` — 提交新 NAV 价格（含偏差/心跳检查）
- `freeze/unfreeze` — 紧急熔断

### compliance-hook
- `initialize` — 创建白名单 PDA
- `add_to_whitelist` — 添加地址 + KYC 信息
- `remove_from_whitelist` — 移除地址
- `transfer_hook` — Token-2022 自动调用的合规检查
