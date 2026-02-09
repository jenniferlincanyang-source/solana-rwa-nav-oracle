'use client';

import { motion } from 'framer-motion';
import { ReactNode } from 'react';

interface Props {
  id: string;
  title: string;
  subtitle: string;
  children: ReactNode;
}

export default function SectionWrapper({ id, title, subtitle, children }: Props) {
  return (
    <section id={id} className="relative py-24 px-6">
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6 }}
          className="mb-16 text-center"
        >
          <h2 className="mb-3 text-3xl font-bold gradient-text">{title}</h2>
          <p className="text-gray-400">{subtitle}</p>
        </motion.div>
        {children}
      </div>
    </section>
  );
}
