'use client';

import { useOracleStore } from '@/stores/oracle-store';
import { MAX_DEVIATION_PERCENT } from '@/lib/constants';
import Card from '@/components/shared/Card';

export default function DeviationThreshold() {
  const { deviation, status } = useOracleStore();
  const pct = Math.min((deviation / MAX_DEVIATION_PERCENT) * 100, 100);
  const isAlert = deviation > MAX_DEVIATION_PERCENT;

  return (
    <Card className="flex-1" glow={isAlert ? 'red' : 'none'}>
      <h4 className="mb-3 font-semibold text-gray-200">Price Deviation</h4>
      <div className="relative mb-3 flex items-center justify-center">
        <svg viewBox="0 0 120 70" className="w-full max-w-[200px]">
          {/* Background arc */}
          <path
            d="M 10 65 A 50 50 0 0 1 110 65"
            fill="none"
            stroke="#1f2937"
            strokeWidth="8"
            strokeLinecap="round"
          />
          {/* Value arc */}
          <path
            d="M 10 65 A 50 50 0 0 1 110 65"
            fill="none"
            stroke={isAlert ? '#f6465d' : deviation > MAX_DEVIATION_PERCENT * 0.6 ? '#f0b90b' : '#0ecb81'}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={`${pct * 1.57} 157`}
            className="transition-all duration-500"
          />
          <text x="60" y="55" textAnchor="middle" fill="#f9fafb" fontSize="16" fontFamily="monospace" fontWeight="bold">
            {deviation.toFixed(1)}%
          </text>
          <text x="60" y="68" textAnchor="middle" fill="#6b7280" fontSize="8">
            max {MAX_DEVIATION_PERCENT}%
          </text>
        </svg>
      </div>
      <div className="text-center text-sm text-gray-400">
        {status === 'attack' ? (
          <span className="text-red">Oracle Attack Blocked!</span>
        ) : status === 'deviation' ? (
          <span className="text-gold">Circuit Breaker Triggered</span>
        ) : (
          <span className="text-green">Within Safe Range</span>
        )}
      </div>
    </Card>
  );
}
