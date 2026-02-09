'use client';

import { motion } from 'framer-motion';
import { Database, ShieldCheck, Clock, AlertTriangle } from 'lucide-react';
import Card from '@/components/shared/Card';

const concepts = [
  {
    icon: Database,
    title: '链下数据源',
    desc: '从 Bloomberg/Reuters 等权威数据源获取美国国债实时价格，经过多个独立 Oracle 节点验证',
  },
  {
    icon: ShieldCheck,
    title: '多签验证 (3/5)',
    desc: '至少 3 个 Oracle 节点签名才能更新链上价格，防止单点故障和恶意操纵',
  },
  {
    icon: Clock,
    title: '心跳检测',
    desc: '每 30 秒检查数据新鲜度，超时自动标记为 Stale 并暂停交易',
  },
  {
    icon: AlertTriangle,
    title: '偏差阈值',
    desc: '单次更新价格偏差不得超过 5%，超出则触发熔断机制，需人工审核',
  },
];

export default function OracleOverview() {
  return (
    <div className="mb-12 grid gap-4 md:grid-cols-2">
      {concepts.map((c, i) => (
        <motion.div
          key={c.title}
          initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ delay: i * 0.1, duration: 0.5 }}
        >
          <Card className="flex gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-gold/10">
              <c.icon className="h-6 w-6 text-gold" />
            </div>
            <div>
              <h3 className="mb-1 font-semibold text-gray-200">{c.title}</h3>
              <p className="text-sm text-gray-400">{c.desc}</p>
            </div>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}
