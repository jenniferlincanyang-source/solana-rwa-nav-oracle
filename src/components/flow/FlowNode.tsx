'use client';

import { memo } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';

interface FlowNodeData {
  label: string;
  description: string;
  icon: string;
  status: 'pending' | 'active' | 'completed' | 'error';
  [key: string]: unknown;
}

function FlowNode({ data }: NodeProps) {
  const d = data as unknown as FlowNodeData;
  const statusColors = {
    pending: 'border-gray-600 bg-surface',
    active: 'border-gold bg-gold/10 glow-gold',
    completed: 'border-green bg-green/10 glow-green',
    error: 'border-red bg-red/10 glow-red',
  };

  const statusDot = {
    pending: 'bg-gray-600',
    active: 'bg-gold animate-pulse',
    completed: 'bg-green',
    error: 'bg-red animate-pulse',
  };

  return (
    <div className={`rounded-xl border-2 px-5 py-4 transition-all duration-500 ${statusColors[d.status]} min-w-[180px]`}>
      <Handle type="target" position={Position.Left} className="!bg-gray-500 !border-gray-600 !w-2 !h-2" />
      <div className="flex items-center gap-2 mb-1">
        <span className={`h-2.5 w-2.5 rounded-full ${statusDot[d.status]}`} />
        <span className="text-lg">{d.icon}</span>
        <span className="font-semibold text-sm text-gray-200">{d.label}</span>
      </div>
      <p className="text-xs text-gray-400 leading-relaxed">{d.description}</p>
      <Handle type="source" position={Position.Right} className="!bg-gray-500 !border-gray-600 !w-2 !h-2" />
    </div>
  );
}

export default memo(FlowNode);
