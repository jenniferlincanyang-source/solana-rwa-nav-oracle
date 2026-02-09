'use client';

import { motion } from 'framer-motion';
import { Shield, Activity, GitBranch } from 'lucide-react';

const features = [
  { icon: Activity, label: 'NAV Oracle', desc: '多签验证 · 心跳检测 · 偏差阈值', href: '#oracle' },
  { icon: Shield, label: 'Compliance Gateway', desc: '白名单 · KYC/AML · Transfer Hook', href: '#compliance' },
  { icon: GitBranch, label: 'Update Flow', desc: '链下估值 → 签名 → 链上验证 → 状态更新', href: '#flow' },
];

export default function Hero() {
  return (
    <section className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 bg-grid">
      {/* Background glow */}
      <div className="pointer-events-none absolute top-1/4 left-1/2 -translate-x-1/2 h-[500px] w-[500px] rounded-full bg-gold/5 blur-[120px]" />

      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="relative z-10 text-center"
      >
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="mb-6 inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/10 px-4 py-1.5"
        >
          <span className="h-2 w-2 rounded-full bg-gold pulse-gold" />
          <span className="text-sm font-medium text-gold">Solana RWA Infrastructure</span>
        </motion.div>

        <h1 className="mb-4 text-5xl font-bold leading-tight md:text-7xl">
          <span className="gradient-text">NAV Oracle</span>
          <br />
          <span className="text-gray-200">更新机制详解</span>
        </h1>

        <p className="mx-auto mb-12 max-w-2xl text-lg text-gray-400">
          深入解析 Solana 生态 RWA 资产净值 Oracle 的工作原理、合规网关逻辑与完整数据更新流程
        </p>

        <div className="grid gap-4 md:grid-cols-3">
          {features.map((f, i) => (
            <motion.a
              key={f.label}
              href={f.href}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 + i * 0.15, duration: 0.5 }}
              whileHover={{ y: -4, borderColor: 'rgba(240,185,11,0.5)' }}
              className="group flex flex-col items-center gap-3 rounded-xl border border-border/60 bg-surface/80 p-6 backdrop-blur transition-colors"
            >
              <f.icon className="h-8 w-8 text-gold transition-transform group-hover:scale-110" />
              <span className="font-semibold text-gray-200">{f.label}</span>
              <span className="text-sm text-gray-500">{f.desc}</span>
            </motion.a>
          ))}
        </div>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5 }}
        className="absolute bottom-8 flex flex-col items-center gap-2"
      >
        <span className="text-xs text-gray-600">Scroll to explore</span>
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
          className="h-6 w-4 rounded-full border border-gray-600 flex items-start justify-center pt-1"
        >
          <div className="h-1.5 w-1 rounded-full bg-gray-500" />
        </motion.div>
      </motion.div>
    </section>
  );
}
