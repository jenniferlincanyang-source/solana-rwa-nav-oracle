export interface PricePoint {
  time: string;
  price: number;
  isStale?: boolean;
  isAttack?: boolean;
}

export interface OracleState {
  currentPrice: number;
  lastUpdate: number;
  heartbeatOk: boolean;
  deviation: number;
  signers: SignerStatus[];
  priceHistory: PricePoint[];
  status: 'normal' | 'stale' | 'deviation' | 'attack';
}

export interface SignerStatus {
  name: string;
  address: string;
  signed: boolean;
  timestamp: number;
}

export interface WhitelistEntry {
  address: string;
  kycLevel: 'none' | 'basic' | 'accredited';
  country: string;
  approved: boolean;
}

export interface TransferResult {
  success: boolean;
  reason?: string;
  step: 'whitelist' | 'kyc' | 'sanctions' | 'transfer';
}

export interface FlowStep {
  id: string;
  label: string;
  description: string;
  status: 'pending' | 'active' | 'completed' | 'error';
}

// --- Treasury Data Types ---

export type TreasuryMaturity = '1Y' | '2Y' | '5Y' | '10Y' | '30Y';

export interface TreasuryYieldPoint {
  date: string;
  maturity: TreasuryMaturity;
  yield: number;
}

export interface YieldCurveSnapshot {
  date: string;
  yields: Record<TreasuryMaturity, number>;
}

export interface TreasuryApiResponse {
  source: 'fred' | 'fiscal' | 'fallback';
  fetchedAt: number;
  yields: YieldCurveSnapshot;
  history: TreasuryYieldPoint[];
}

export type DataSourceStatus = 'live-fred' | 'live-fiscal' | 'simulated' | 'loading' | 'error';

// --- Solana Types ---

export interface OnChainOracleState {
  authority: string;
  currentPrice: number;
  previousPrice: number;
  lastUpdate: number;
  updateCount: number;
  minSigners: number;
  maxStaleness: number;
  maxDeviationBps: number;
  authorizedSigners: string[];
}

export interface DevnetStatus {
  connected: boolean;
  programDeployed: boolean;
  walletConnected: boolean;
  walletAddress: string | null;
  lastTxSignature: string | null;
}

export type InteractionMode = 'simulation' | 'devnet';
