export const NAV_BASE_PRICE = 100.25;
export const HEARTBEAT_INTERVAL = 30; // seconds
export const MAX_DEVIATION_PERCENT = 5;
export const MIN_SIGNERS = 3;
export const TOTAL_SIGNERS = 5;

export const SIGNERS = [
  { name: 'Oracle Node A', address: '7xKX...3nPq' },
  { name: 'Oracle Node B', address: '9mRt...8vWz' },
  { name: 'Oracle Node C', address: '4pLs...2kFj' },
  { name: 'Oracle Node D', address: '6wNh...5tYm' },
  { name: 'Oracle Node E', address: '2bQr...9gXc' },
];

export const WHITELISTED_ADDRESSES: Record<string, { kycLevel: string; country: string }> = {
  'Hk7f...9xPm': { kycLevel: 'accredited', country: 'US' },
  'Bx3r...4wNq': { kycLevel: 'accredited', country: 'SG' },
  'Tm8s...2vLk': { kycLevel: 'basic', country: 'JP' },
};

export const SANCTIONED_COUNTRIES = ['KP', 'IR', 'CU', 'SY'];

export const SECTIONS = [
  { id: 'oracle', label: 'NAV Oracle' },
  { id: 'compliance', label: 'Compliance Gateway' },
  { id: 'flow', label: 'Update Flow' },
] as const;

// --- Treasury API Configuration ---

import type { TreasuryMaturity } from './types';

export const FRED_SERIES: Record<TreasuryMaturity, string> = {
  '1Y': 'DGS1',
  '2Y': 'DGS2',
  '5Y': 'DGS5',
  '10Y': 'DGS10',
  '30Y': 'DGS30',
};

export const TREASURY_CACHE_TTL = 5 * 60 * 1000; // 5 minutes

export const MATURITY_LABELS: Record<TreasuryMaturity, string> = {
  '1Y': '1 Year',
  '2Y': '2 Year',
  '5Y': '5 Year',
  '10Y': '10 Year',
  '30Y': '30 Year',
};

export const MATURITY_COLORS: Record<TreasuryMaturity, string> = {
  '1Y': '#1e90ff',
  '2Y': '#a855f7',
  '5Y': '#0ecb81',
  '10Y': '#f0b90b',
  '30Y': '#f6465d',
};

// --- Solana Configuration ---

export const SOLANA_DEVNET_RPC = process.env.NEXT_PUBLIC_SOLANA_RPC_URL || 'https://api.devnet.solana.com';
export const ORACLE_PROGRAM_ID = process.env.NEXT_PUBLIC_ORACLE_PROGRAM_ID || '';
export const COMPLIANCE_PROGRAM_ID = process.env.NEXT_PUBLIC_COMPLIANCE_PROGRAM_ID || '';
