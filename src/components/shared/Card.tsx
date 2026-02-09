'use client';

import { motion } from 'framer-motion';
import { ReactNode } from 'react';

interface Props {
  children: ReactNode;
  className?: string;
  glow?: 'gold' | 'green' | 'red' | 'none';
}

export default function Card({ children, className = '', glow = 'none' }: Props) {
  const glowClass = glow !== 'none' ? `glow-${glow}` : '';
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.5 }}
      className={`rounded-xl border border-border/60 bg-surface p-6 ${glowClass} ${className}`}
    >
      {children}
    </motion.div>
  );
}
