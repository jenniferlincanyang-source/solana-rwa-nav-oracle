'use client';

import { useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { useOracleStore } from '@/stores/oracle-store';
import { MAX_DEVIATION_PERCENT } from '@/lib/constants';
import { useTreasuryData } from '@/hooks/useTreasuryData';
import { yieldToNavPrice } from '@/lib/treasury-api';
import Card from '@/components/shared/Card';
import Badge from '@/components/shared/Badge';
import DataSourceIndicator from './DataSourceIndicator';
import { TrendingUp, Pause, Skull, RotateCcw } from 'lucide-react';

export default function PriceFeedSimulator() {
  const {
    priceHistory, currentPrice, status, deviation, realBasePrice, dataSource, treasuryYields,
    tick, simulateSpike, simulateStale, simulateAttack, reset, initFromTreasury,
  } = useOracleStore();

  const { data: treasuryData, status: treasuryStatus } = useTreasuryData();

  // Initialize store from real Treasury data
  useEffect(() => {
    if (!treasuryData) return;
    const y10 = treasuryData.yields.yields['10Y'];
    if (!y10) return;
    const navPrice = yieldToNavPrice(y10);
    initFromTreasury(treasuryData.yields, treasuryStatus, navPrice);
  }, [treasuryData, treasuryStatus, initFromTreasury]);

  // Price tick
  useEffect(() => {
    const id = setInterval(tick, 2000);
    return () => clearInterval(id);
  }, [tick]);

  const statusBadge = {
    normal: { label: 'Normal', variant: 'green' as const },
    stale: { label: 'Stale', variant: 'gold' as const },
    deviation: { label: 'Deviation Alert', variant: 'red' as const },
    attack: { label: 'Attack Detected', variant: 'red' as const },
  }[status];

  const base = realBasePrice;
  const upperBound = base * (1 + MAX_DEVIATION_PERCENT / 100);
  const lowerBound = base * (1 - MAX_DEVIATION_PERCENT / 100);

  return (
    <Card className="mb-8">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h3 className="text-lg font-semibold text-gray-200">NAV Price Feed</h3>
            <Badge label={statusBadge.label} variant={statusBadge.variant} />
          </div>
          <div className="mt-1 flex items-baseline gap-3">
            <span className="font-mono text-3xl font-bold text-gold">${currentPrice.toFixed(2)}</span>
            <span className="text-sm text-gray-500">deviation: {deviation.toFixed(2)}%</span>
          </div>
          <div className="mt-1">
            <DataSourceIndicator status={dataSource} date={treasuryYields?.date} />
          </div>
        </div>
        <div className="flex gap-2">
          <SimButton icon={TrendingUp} label="Spike" onClick={simulateSpike} color="text-gold" />
          <SimButton icon={Pause} label="Stale" onClick={simulateStale} color="text-blue" />
          <SimButton icon={Skull} label="Attack" onClick={simulateAttack} color="text-red" />
          <SimButton icon={RotateCcw} label="Reset" onClick={reset} color="text-gray-400" />
        </div>
      </div>

      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={priceHistory}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
            <XAxis dataKey="time" stroke="#6b7280" tick={{ fontSize: 11 }} />
            <YAxis domain={['auto', 'auto']} stroke="#6b7280" tick={{ fontSize: 11 }} />
            <Tooltip
              contentStyle={{ background: '#111827', border: '1px solid #374151', borderRadius: 8 }}
              labelStyle={{ color: '#9ca3af' }}
            />
            <ReferenceLine y={upperBound} stroke="#f6465d" strokeDasharray="5 5" label={{ value: `+${MAX_DEVIATION_PERCENT}%`, fill: '#f6465d', fontSize: 11 }} />
            <ReferenceLine y={lowerBound} stroke="#f6465d" strokeDasharray="5 5" label={{ value: `-${MAX_DEVIATION_PERCENT}%`, fill: '#f6465d', fontSize: 11 }} />
            <ReferenceLine y={base} stroke="#374151" strokeDasharray="2 2" />
            <Line
              type="monotone"
              dataKey="price"
              stroke="#f0b90b"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, fill: '#f0b90b' }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}

function SimButton({ icon: Icon, label, onClick, color }: { icon: React.ElementType; label: string; onClick: () => void; color: string }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1.5 rounded-lg border border-border/60 bg-surface-light px-3 py-1.5 text-sm ${color} transition-colors hover:border-gold/40`}
    >
      <Icon className="h-4 w-4" />
      {label}
    </button>
  );
}
