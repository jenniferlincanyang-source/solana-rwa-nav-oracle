'use client';

import { motion } from 'framer-motion';
import { SECTIONS } from '@/lib/constants';
import WalletButton from '@/components/shared/WalletButton';

export default function Header() {
  return (
    <motion.header
      initial={{ y: -60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="fixed top-0 left-0 right-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-xl"
    >
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6">
        <div className="flex items-center gap-2">
          <div className="h-2 w-2 rounded-full bg-gold pulse-gold" />
          <span className="font-mono text-sm font-semibold text-gold">
            SOL / RWA
          </span>
        </div>
        <nav className="flex items-center gap-6">
          {SECTIONS.map(s => (
            <a
              key={s.id}
              href={`#${s.id}`}
              className="text-sm text-gray-400 transition-colors hover:text-gold"
            >
              {s.label}
            </a>
          ))}
          <WalletButton />
        </nav>
      </div>
    </motion.header>
  );
}
