'use client';

import { useOracleStore } from '@/stores/oracle-store';
import { HEARTBEAT_INTERVAL } from '@/lib/constants';
import Card from '@/components/shared/Card';
import StatusIndicator from '@/components/shared/StatusIndicator';
import { useEffect, useState } from 'react';

export default function HeartbeatMonitor() {
  const { lastUpdate, heartbeatOk } = useOracleStore();
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setElapsed(Math.floor((Date.now() - lastUpdate) / 1000));
    }, 1000);
    return () => clearInterval(id);
  }, [lastUpdate]);

  const pct = Math.min((elapsed / HEARTBEAT_INTERVAL) * 100, 100);
  const barColor = heartbeatOk ? 'bg-green' : 'bg-red';

  return (
    <Card className="flex-1">
      <div className="mb-3 flex items-center justify-between">
        <h4 className="font-semibold text-gray-200">Heartbeat Monitor</h4>
        <StatusIndicator
          status={heartbeatOk ? 'ok' : 'error'}
          label={heartbeatOk ? 'Healthy' : 'Stale'}
        />
      </div>
      <div className="mb-2 text-sm text-gray-400">
        Last update: <span className="font-mono text-gray-300">{elapsed}s ago</span>
        <span className="text-gray-600"> / {HEARTBEAT_INTERVAL}s max</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-gray-800">
        <div
          className={`h-full rounded-full transition-all duration-1000 ${barColor}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </Card>
  );
}
