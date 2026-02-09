'use client';

import { useState } from 'react';
import CodeBlock from '@/components/shared/CodeBlock';
import { ORACLE_UPDATE_CODE, ORACLE_STATE_CODE } from '@/lib/code-snippets';

const tabs = [
  { id: 'update', label: 'update_nav()', code: ORACLE_UPDATE_CODE },
  { id: 'state', label: 'OracleState', code: ORACLE_STATE_CODE },
];

export default function OracleCodeSnippet() {
  const [active, setActive] = useState('update');
  const tab = tabs.find(t => t.id === active)!;

  return (
    <div className="mt-8">
      <h4 className="mb-4 font-semibold text-gray-200">Anchor Program Code</h4>
      <div className="mb-3 flex gap-2">
        {tabs.map(t => (
          <button
            key={t.id}
            onClick={() => setActive(t.id)}
            className={`rounded-lg px-3 py-1.5 font-mono text-sm transition-colors ${
              active === t.id
                ? 'bg-gold/15 text-gold border border-gold/30'
                : 'text-gray-400 hover:text-gray-300 border border-transparent'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <CodeBlock code={tab.code} title={`nav_oracle/src/lib.rs — ${tab.label}`} />
    </div>
  );
}
