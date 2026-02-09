'use client';

import { useOracleStore } from '@/stores/oracle-store';
import { MIN_SIGNERS } from '@/lib/constants';
import Card from '@/components/shared/Card';
import { CheckCircle, XCircle } from 'lucide-react';

export default function MultiSigPanel() {
  const { signers } = useOracleStore();
  const signedCount = signers.filter(s => s.signed).length;
  const quorumMet = signedCount >= MIN_SIGNERS;

  return (
    <Card className="flex-1" glow={quorumMet ? 'green' : 'red'}>
      <div className="mb-3 flex items-center justify-between">
        <h4 className="font-semibold text-gray-200">Multi-Sig Verification</h4>
        <span className={`font-mono text-sm ${quorumMet ? 'text-green' : 'text-red'}`}>
          {signedCount}/{signers.length} ({MIN_SIGNERS} required)
        </span>
      </div>
      <div className="space-y-2">
        {signers.map(s => (
          <div key={s.name} className="flex items-center justify-between rounded-lg bg-surface-light/50 px-3 py-2">
            <div className="flex items-center gap-2">
              {s.signed ? (
                <CheckCircle className="h-4 w-4 text-green" />
              ) : (
                <XCircle className="h-4 w-4 text-red" />
              )}
              <span className="text-sm text-gray-300">{s.name}</span>
            </div>
            <span className="font-mono text-xs text-gray-500">{s.address}</span>
          </div>
        ))}
      </div>
    </Card>
  );
}
