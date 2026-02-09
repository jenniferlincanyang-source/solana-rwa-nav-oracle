import { create } from 'zustand';
import type { OracleState, PricePoint, SignerStatus, DataSourceStatus, YieldCurveSnapshot } from '@/lib/types';
import { NAV_BASE_PRICE, SIGNERS, HEARTBEAT_INTERVAL, MAX_DEVIATION_PERCENT } from '@/lib/constants';

function generatePrice(base: number, volatility: number = 0.001): number {
  const change = (Math.random() - 0.5) * 2 * volatility * base;
  return Math.round((base + change) * 100) / 100;
}

function timeLabel(): string {
  const now = new Date();
  return `${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;
}

interface OracleStore extends OracleState {
  // Real data fields
  dataSource: DataSourceStatus;
  realBasePrice: number;
  treasuryYields: YieldCurveSnapshot | null;

  // Actions
  tick: () => void;
  simulateSpike: () => void;
  simulateStale: () => void;
  simulateAttack: () => void;
  reset: () => void;
  initFromTreasury: (yields: YieldCurveSnapshot, source: DataSourceStatus, navPrice: number) => void;
}

const initialSigners: SignerStatus[] = SIGNERS.map(s => ({
  ...s,
  signed: true,
  timestamp: Date.now(),
}));

function makeInitialHistory(basePrice: number): PricePoint[] {
  return Array.from({ length: 20 }, (_, i) => ({
    time: `00:${(i * 3).toString().padStart(2, '0')}`,
    price: generatePrice(basePrice, 0.0005),
  }));
}

export const useOracleStore = create<OracleStore>((set, get) => ({
  currentPrice: NAV_BASE_PRICE,
  lastUpdate: Date.now(),
  heartbeatOk: true,
  deviation: 0,
  signers: initialSigners,
  priceHistory: makeInitialHistory(NAV_BASE_PRICE),
  status: 'normal',

  // Real data fields
  dataSource: 'loading',
  realBasePrice: NAV_BASE_PRICE,
  treasuryYields: null,

  initFromTreasury: (yields, source, navPrice) => {
    const state = get();
    set({
      dataSource: source,
      realBasePrice: navPrice,
      treasuryYields: yields,
      currentPrice: navPrice,
      priceHistory: makeInitialHistory(navPrice),
    });
  },

  tick: () => {
    const state = get();
    if (state.status === 'stale') return;

    const base = state.realBasePrice;
    const newPrice = generatePrice(state.currentPrice, 0.001);
    const deviation = Math.abs((newPrice - base) / base * 100);
    const now = Date.now();
    const staleness = (now - state.lastUpdate) / 1000;

    set({
      currentPrice: newPrice,
      lastUpdate: now,
      heartbeatOk: staleness < HEARTBEAT_INTERVAL,
      deviation: Math.round(deviation * 100) / 100,
      priceHistory: [
        ...state.priceHistory.slice(-29),
        { time: timeLabel(), price: newPrice },
      ],
      signers: state.signers.map(s => ({ ...s, signed: true, timestamp: now })),
    });
  },

  simulateSpike: () => {
    const state = get();
    const spikePrice = state.currentPrice * 1.08;
    set({
      currentPrice: Math.round(spikePrice * 100) / 100,
      deviation: 8,
      status: 'deviation',
      priceHistory: [
        ...state.priceHistory.slice(-29),
        { time: timeLabel(), price: Math.round(spikePrice * 100) / 100 },
      ],
    });
    setTimeout(() => set({ status: 'normal', deviation: 0 }), 5000);
  },

  simulateStale: () => {
    set({
      status: 'stale',
      heartbeatOk: false,
      lastUpdate: Date.now() - HEARTBEAT_INTERVAL * 2 * 1000,
    });
    setTimeout(() => {
      set({ status: 'normal', heartbeatOk: true, lastUpdate: Date.now() });
    }, 6000);
  },

  simulateAttack: () => {
    const state = get();
    const attackPrice = state.currentPrice * 0.5;
    set({
      status: 'attack',
      deviation: 50,
      signers: state.signers.map((s, i) => ({
        ...s,
        signed: i < 2,
      })),
      priceHistory: [
        ...state.priceHistory.slice(-29),
        { time: timeLabel(), price: Math.round(attackPrice * 100) / 100, isAttack: true },
      ],
    });
    setTimeout(() => {
      set({
        status: 'normal',
        deviation: 0,
        signers: state.signers.map(s => ({ ...s, signed: true })),
      });
    }, 6000);
  },

  reset: () => {
    const state = get();
    const base = state.realBasePrice;
    set({
      currentPrice: base,
      lastUpdate: Date.now(),
      heartbeatOk: true,
      deviation: 0,
      status: 'normal',
      signers: initialSigners.map(s => ({ ...s, signed: true, timestamp: Date.now() })),
      priceHistory: makeInitialHistory(base),
    });
  },
}));
