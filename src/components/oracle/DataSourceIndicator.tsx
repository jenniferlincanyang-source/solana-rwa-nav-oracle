'use client';

import type { DataSourceStatus } from '@/lib/types';
import { Wifi, WifiOff, Radio, Loader2 } from 'lucide-react';

interface Props {
  status: DataSourceStatus;
  date?: string;
}

const config: Record<DataSourceStatus, { label: string; color: string; icon: typeof Wifi }> = {
  'live-fred': { label: 'FRED Live', color: 'text-green', icon: Wifi },
  'live-fiscal': { label: 'Fiscal Live', color: 'text-green', icon: Wifi },
  'simulated': { label: 'Simulated', color: 'text-gold', icon: Radio },
  'loading': { label: 'Loading...', color: 'text-gray-400', icon: Loader2 },
  'error': { label: 'Offline', color: 'text-red', icon: WifiOff },
};

export default function DataSourceIndicator({ status, date }: Props) {
  const c = config[status];
  const Icon = c.icon;
  const isLoading = status === 'loading';

  return (
    <div className="flex items-center gap-2">
      <Icon className={`h-3.5 w-3.5 ${c.color} ${isLoading ? 'animate-spin' : ''}`} />
      <span className={`text-xs font-medium ${c.color}`}>{c.label}</span>
      {date && <span className="text-xs text-gray-600">({date})</span>}
    </div>
  );
}
