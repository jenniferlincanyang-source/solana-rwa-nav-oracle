'use client';

import { motion } from 'framer-motion';
import { UserCheck, FileSearch, Globe, Lock } from 'lucide-react';
import Card from '@/components/shared/Card';

const steps = [
  {
    icon: UserCheck,
    title: '白名单验证',
    desc: '检查接收方地址是否在链上白名单 PDA 中注册',
    detail: 'Token-2022 Transfer Hook 在每次转账时自动触发',
  },
  {
    icon: FileSearch,
    title: 'KYC 等级检查',
    desc: '验证接收方 KYC 认证等级是否满足 RWA 要求',
    detail: '合格投资者 (Accredited Investor) 认证',
  },
  {
    icon: Globe,
    title: '制裁名单筛查',
    desc: '检查接收方所在司法管辖区是否在制裁名单中',
    detail: 'OFAC / EU / UN 制裁名单实时比对',
  },
  {
    icon: Lock,
    title: '转账限额控制',
    desc: '检查日累计转账金额是否超过限额',
    detail: '防止洗钱和异常大额转账',
  },
];

export default function ComplianceOverview() {
  return (
    <div className="mb-12 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {steps.map((s, i) => (
        <motion.div
          key={s.title}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: i * 0.1, duration: 0.5 }}
        >
          <Card className="relative h-full overflow-hidden">
            <div className="absolute top-0 right-0 font-mono text-6xl font-bold text-gray-800/30">
              {i + 1}
            </div>
            <s.icon className="mb-3 h-8 w-8 text-gold" />
            <h4 className="mb-1 font-semibold text-gray-200">{s.title}</h4>
            <p className="mb-2 text-sm text-gray-400">{s.desc}</p>
            <p className="text-xs text-gray-500">{s.detail}</p>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}
