import { NextResponse } from 'next/server';

const FRED_BASE = 'https://api.stlouisfed.org/fred/series/observations';
const SERIES_IDS: Record<string, string> = {
  '1Y': 'DGS1',
  '2Y': 'DGS2',
  '5Y': 'DGS5',
  '10Y': 'DGS10',
  '30Y': 'DGS30',
};

interface FredObservation {
  date: string;
  value: string;
}

let cache: { data: unknown; timestamp: number } | null = null;
const CACHE_TTL = 5 * 60 * 1000;

export async function GET() {
  // Return cache if fresh
  if (cache && Date.now() - cache.timestamp < CACHE_TTL) {
    return NextResponse.json(cache.data);
  }

  const apiKey = process.env.FRED_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: 'FRED_API_KEY not configured', source: 'fred' },
      { status: 503 }
    );
  }

  try {
    // Fetch all maturities in parallel
    const entries = Object.entries(SERIES_IDS);
    const results = await Promise.all(
      entries.map(async ([maturity, seriesId]) => {
        const url = `${FRED_BASE}?series_id=${seriesId}&api_key=${apiKey}&file_type=json&sort_order=desc&limit=30`;
        const res = await fetch(url, { next: { revalidate: 300 } });
        if (!res.ok) throw new Error(`FRED ${seriesId}: ${res.status}`);
        const json = await res.json();
        const observations: FredObservation[] = json.observations || [];
        return { maturity, observations };
      })
    );

    // Build latest yield curve
    const latestYields: Record<string, number> = {};
    let latestDate = '';
    const history: Array<{ date: string; maturity: string; yield: number }> = [];

    for (const { maturity, observations } of results) {
      for (const obs of observations) {
        if (obs.value === '.') continue; // FRED uses '.' for missing data
        const val = parseFloat(obs.value);
        if (isNaN(val)) continue;

        history.push({ date: obs.date, maturity, yield: val });

        if (!latestYields[maturity]) {
          latestYields[maturity] = val;
          if (!latestDate || obs.date > latestDate) latestDate = obs.date;
        }
      }
    }

    const response = {
      source: 'fred' as const,
      fetchedAt: Date.now(),
      yields: { date: latestDate, yields: latestYields },
      history: history.slice(0, 150), // Cap history size
    };

    cache = { data: response, timestamp: Date.now() };
    return NextResponse.json(response);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json(
      { error: message, source: 'fred' },
      { status: 502 }
    );
  }
}
