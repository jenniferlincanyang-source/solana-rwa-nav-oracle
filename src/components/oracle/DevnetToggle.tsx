'use client';

import { useState, useEffect } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { checkProgramDeployed } from '@/lib/solana';
import Badge from '@/components/shared/Badge';
import { Globe, Cpu } from 'lucide-react';

export default function DevnetToggle() {
  const { connected } = useWallet();
  const [programDeployed, setProgramDeployed] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    checkProgramDeployed().then(ok => {
      setProgramDeployed(ok);
      setChecking(false);
    });
  }, []);

  const canGoLive = connected && programDeployed;

  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-1.5">
        <Cpu className="h-3.5 w-3.5 text-gray-500" />
        <span className="text-xs text-gray-500">Devnet</span>
      </div>
      {checking ? (
        <Badge label="Checking..." variant="gray" />
      ) : programDeployed ? (
        <Badge label="Program Live" variant="green" />
      ) : (
        <Badge label="No Program" variant="gray" />
      )}
      {connected ? (
        <Badge label="Wallet Connected" variant="green" />
      ) : (
        <Badge label="No Wallet" variant="gray" />
      )}
    </div>
  );
}
