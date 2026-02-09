import { NextResponse } from 'next/server';

const FISCAL_BASE = 'https://api.fiscaldata.treasury.gov/services/api/fiscal_service';
const ENDPOINT = '/v2/accounting/od/avg_interest_rates';

interface FiscalRecord {
  record_date: string;
  security_desc: string;
  avg_interest_rate_amt: string;
}

let cache: { data: unknown; timestamp: number } | null = null;
const CACHE_TTL = 30 * 60 * 1000; // 30 min (monthly data, no need to refresh often)

// Map fiscal security descriptions to our maturity labels
const SECURITY_MAP: Record<string, string> = {
  'Treasury Bills': '1Y',
  'Treasury Notes': '5Y',
  'Treasury Bonds': '30Y',
  'Treasury Inflation-Protected Securities (TIPS)': '10Y',
};

export async function GET() {
  if (cache && Date.now() - cache.timestamp < CACHE_TTL) {
    return NextResponse.json(cache.data);
  }

  try {
    const url = `${FISCAL_BASE}${ENDPOINT}?sort=-record_date&page[size]=20&filter=security_type_desc:eq:Marketable`;
    const res = await fetch(url, { next: { revalidate: 1800 } });
    if (!res.ok) throw new Error(`Fiscal API: ${res.status}`);

    const json = await res.json();
    const records: FiscalRecord[] = json.data || [];

    const latestYields: Record<string, number> = {};
    let latestDate = '';

    for (const rec of records) {
      const maturity = SECURITY_MAP[rec.security_desc];
      if (!maturity) continue;
      const rate = parseFloat(rec.avg_interest_rate_amt);
      if (isNaN(rate)) continue;

      if (!latestYields[maturity]) {
        latestYields[maturity] = rate;
        if (!latestDate || rec.record_date > latestDate) {
          latestDate = rec.record_date;
        }
      }
    }

    // Fill missing maturities with interpolation
    if (latestYields['1Y'] && latestYields['5Y'] && !latestYields['2Y']) {
      latestYields['2Y'] = +(latestYields['1Y'] * 0.6 + latestYields['5Y'] * 0.4).toFixed(2);
    }
    if (latestYields['5Y'] && latestYields['30Y'] && !latestYields['10Y']) {
      latestYields['10Y'] = +(latestYields['5Y'] * 0.5 + latestYields['30Y'] * 0.5).toFixed(2);
    }

    const response = {
      source: 'fiscal' as const,
      fetchedAt: Date.now(),
      yields: { date: latestDate, yields: latestYields },
      history: [],
    };

    cache = { data: response, timestamp: Date.now() };
    return NextResponse.json(response);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json(
      { error: message, source: 'fiscal' },
      { status: 502 }
    );
  }
}
