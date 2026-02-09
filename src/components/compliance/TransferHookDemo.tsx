'use client';

import { motion } from 'framer-motion';
import Card from '@/components/shared/Card';
import { ArrowRight } from 'lucide-react';

const pipeline = [
  { label: 'Token Transfer', sub: 'spl_transfer', color: 'bg-blue' },
  { label: 'Transfer Hook', sub: 'CPI invoke', color: 'bg-purple' },
  { label: 'Whitelist PDA', sub: 'seeds check', color: 'bg-gold' },
  { label: 'KYC Verify', sub: 'level >= 2', color: 'bg-gold' },
  { label: 'Sanctions', sub: 'OFAC check', color: 'bg-gold' },
  { label: 'Approved', sub: 'transfer ok', color: 'bg-green' },
];

export default function TransferHookDemo() {
  return (
    <Card className="mb-8">
      <h4 className="mb-4 font-semibold text-gray-200">Token-2022 Transfer Hook Pipeline</h4>
      <p className="mb-6 text-sm text-gray-400">
        每次 RWA Token 转账都会自动触发 Transfer Hook，执行以下合规检查链：
      </p>
      <div className="flex flex-wrap items-center justify-center gap-2">
        {pipeline.map((p, i) => (
          <motion.div
            key={p.label}
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.15, duration: 0.4 }}
            className="flex items-center gap-2"
          >
            <div className="flex flex-col items-center rounded-lg border border-border/60 bg-surface-light px-4 py-3">
              <div className={`mb-1 h-1.5 w-8 rounded-full ${p.color}`} />
              <span className="text-sm font-medium text-gray-200">{p.label}</span>
              <span className="text-xs text-gray-500">{p.sub}</span>
            </div>
            {i < pipeline.length - 1 && (
              <ArrowRight className="h-4 w-4 text-gray-600" />
            )}
          </motion.div>
        ))}
      </div>
    </Card>
  );
}
