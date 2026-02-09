'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import type { YieldCurveSnapshot, TreasuryMaturity } from '@/lib/types';
import { MATURITY_LABELS, MATURITY_COLORS } from '@/lib/constants';
import Card from '@/components/shared/Card';

interface Props {
  yields: YieldCurveSnapshot | null;
}

const maturities: TreasuryMaturity[] = ['1Y', '2Y', '5Y', '10Y', '30Y'];

export default function YieldCurve({ yields }: Props) {
  if (!yields) return null;

  const data = maturities
    .filter(m => yields.yields[m] !== undefined)
    .map(m => ({
      maturity: MATURITY_LABELS[m],
      yield: yields.yields[m],
      color: MATURITY_COLORS[m],
      key: m,
    }));

  if (data.length === 0) return null;

  return (
    <Card className="mb-8">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h4 className="font-semibold text-gray-200">US Treasury Yield Curve</h4>
          <p className="text-sm text-gray-500">Data date: {yields.date}</p>
        </div>
        <div className="flex gap-3">
          {data.map(d => (
            <div key={d.key} className="text-center">
              <div className="font-mono text-lg font-bold" style={{ color: d.color }}>
                {d.yield.toFixed(2)}%
              </div>
              <div className="text-xs text-gray-500">{d.key}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} barSize={40}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
            <XAxis dataKey="maturity" stroke="#6b7280" tick={{ fontSize: 12 }} />
            <YAxis
              stroke="#6b7280"
              tick={{ fontSize: 11 }}
              domain={[0, 'auto']}
              tickFormatter={v => `${v}%`}
            />
            <Tooltip
              contentStyle={{ background: '#111827', border: '1px solid #374151', borderRadius: 8 }}
              formatter={(value: number | undefined) => [`${(value ?? 0).toFixed(2)}%`, 'Yield']}
            />
            <Bar dataKey="yield" radius={[4, 4, 0, 0]}>
              {data.map((d, i) => (
                <Cell key={i} fill={d.color} fillOpacity={0.8} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
