'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Card from '@/components/shared/Card';
import Badge from '@/components/shared/Badge';
import { WHITELISTED_ADDRESSES, SANCTIONED_COUNTRIES } from '@/lib/constants';
import { CheckCircle, XCircle, ArrowRight } from 'lucide-react';

interface CheckResult {
  step: string;
  passed: boolean;
  message: string;
}

const presetAddresses = [
  { addr: 'Hk7f...9xPm', label: 'Whitelisted (US Accredited)' },
  { addr: 'Bx3r...4wNq', label: 'Whitelisted (SG Accredited)' },
  { addr: 'Tm8s...2vLk', label: 'Whitelisted (JP Basic KYC)' },
  { addr: 'Zq5w...1mRt', label: 'Not Whitelisted' },
];

export default function WhitelistDemo() {
  const [address, setAddress] = useState('');
  const [results, setResults] = useState<CheckResult[]>([]);
  const [checking, setChecking] = useState(false);

  const runCheck = (addr: string) => {
    setAddress(addr);
    setResults([]);
    setChecking(true);

    const entry = WHITELISTED_ADDRESSES[addr];
    const checks: CheckResult[] = [];

    setTimeout(() => {
      checks.push({
        step: 'Whitelist',
        passed: !!entry,
        message: entry ? `Address found in whitelist PDA` : 'Address NOT in whitelist — transfer rejected',
      });
      setResults([...checks]);

      if (!entry) { setChecking(false); return; }

      setTimeout(() => {
        const kycOk = entry.kycLevel === 'accredited';
        checks.push({
          step: 'KYC Level',
          passed: kycOk,
          message: kycOk ? `KYC: ${entry.kycLevel} — meets requirement` : `KYC: ${entry.kycLevel} — insufficient for RWA`,
        });
        setResults([...checks]);

        if (!kycOk) { setChecking(false); return; }

        setTimeout(() => {
          const sanctionOk = !SANCTIONED_COUNTRIES.includes(entry.country);
          checks.push({
            step: 'Sanctions',
            passed: sanctionOk,
            message: sanctionOk ? `Jurisdiction: ${entry.country} — clear` : `Jurisdiction: ${entry.country} — SANCTIONED`,
          });
          setResults([...checks]);

          if (!sanctionOk) { setChecking(false); return; }

          setTimeout(() => {
            checks.push({
              step: 'Transfer',
              passed: true,
              message: 'All checks passed — transfer approved!',
            });
            setResults([...checks]);
            setChecking(false);
          }, 600);
        }, 600);
      }, 600);
    }, 600);
  };

  return (
    <Card className="mb-8">
      <h4 className="mb-4 font-semibold text-gray-200">Interactive Whitelist Check</h4>
      <p className="mb-4 text-sm text-gray-400">
        Select an address to simulate the Transfer Hook compliance check pipeline:
      </p>

      <div className="mb-6 flex flex-wrap gap-2">
        {presetAddresses.map(p => (
          <button
            key={p.addr}
            onClick={() => runCheck(p.addr)}
            disabled={checking}
            className={`rounded-lg border px-3 py-2 text-left text-sm transition-colors ${
              address === p.addr
                ? 'border-gold/50 bg-gold/10 text-gold'
                : 'border-border/60 bg-surface-light text-gray-300 hover:border-gold/30'
            } disabled:opacity-50`}
          >
            <span className="font-mono text-xs text-gray-500">{p.addr}</span>
            <br />
            <span className="text-xs">{p.label}</span>
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {results.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-3"
          >
            {results.map((r, i) => (
              <motion.div
                key={r.step}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className={`flex items-start gap-3 rounded-lg border p-3 ${
                  r.passed ? 'border-green/30 bg-green/5' : 'border-red/30 bg-red/5'
                }`}
              >
                {r.passed ? (
                  <CheckCircle className="mt-0.5 h-5 w-5 shrink-0 text-green" />
                ) : (
                  <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red" />
                )}
                <div>
                  <div className="flex items-center gap-2">
                    <Badge label={`Step ${i + 1}`} variant={r.passed ? 'green' : 'red'} />
                    <span className="text-sm font-medium text-gray-200">{r.step}</span>
                  </div>
                  <p className="mt-1 text-sm text-gray-400">{r.message}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
}
