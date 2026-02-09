import type { TreasuryApiResponse, YieldCurveSnapshot, TreasuryYieldPoint } from './types';

let clientCache: { data: TreasuryApiResponse; timestamp: number } | null = null;
const CLIENT_CACHE_TTL = 3 * 60 * 1000; // 3 minutes

// Fallback simulated data
function getFallbackData(): TreasuryApiResponse {
  const today = new Date().toISOString().slice(0, 10);
  return {
    source: 'fallback',
    fetchedAt: Date.now(),
    yields: {
      date: today,
      yields: { '1Y': 4.18, '2Y': 4.02, '5Y': 3.95, '10Y': 4.25, '30Y': 4.52 },
    },
    history: [],
  };
}

/**
 * Fetch real Treasury yield data with 3-tier fallback:
 * FRED API → Fiscal API → Simulated data
 */
export async function fetchTreasuryData(): Promise<TreasuryApiResponse> {
  // Return client cache if fresh
  if (clientCache && Date.now() - clientCache.timestamp < CLIENT_CACHE_TTL) {
    return clientCache.data;
  }

  // Try FRED API first
  try {
    const res = await fetch('/api/treasury');
    if (res.ok) {
      const data: TreasuryApiResponse = await res.json();
      if (data.yields && Object.keys(data.yields.yields).length > 0) {
        clientCache = { data, timestamp: Date.now() };
        return data;
      }
    }
  } catch {
    // Fall through to fiscal
  }

  // Try Fiscal API
  try {
    const res = await fetch('/api/treasury/fiscal');
    if (res.ok) {
      const data: TreasuryApiResponse = await res.json();
      if (data.yields && Object.keys(data.yields.yields).length > 0) {
        clientCache = { data, timestamp: Date.now() };
        return data;
      }
    }
  } catch {
    // Fall through to fallback
  }

  // Fallback to simulated data
  const fallback = getFallbackData();
  clientCache = { data: fallback, timestamp: Date.now() };
  return fallback;
}

/**
 * Convert 10Y Treasury yield to a NAV price using simplified bond pricing.
 * Assumes a $100 par value bond with 10Y maturity, semi-annual coupon at 4%.
 * NAV = sum of discounted cash flows.
 */
export function yieldToNavPrice(yieldPercent: number): number {
  const couponRate = 0.04; // 4% annual coupon
  const par = 100;
  const periods = 20; // 10 years × 2 semi-annual
  const r = yieldPercent / 100 / 2; // semi-annual yield

  if (r <= 0) return par;

  let price = 0;
  const coupon = (couponRate / 2) * par;

  for (let t = 1; t <= periods; t++) {
    price += coupon / Math.pow(1 + r, t);
  }
  price += par / Math.pow(1 + r, periods);

  return Math.round(price * 100) / 100;
}
