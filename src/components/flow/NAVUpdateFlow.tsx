'use client';

import { useState, useCallback, useEffect } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  type Node,
  type Edge,
  BackgroundVariant,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import FlowNode from './FlowNode';
import Card from '@/components/shared/Card';
import Badge from '@/components/shared/Badge';
import { Play, RotateCcw } from 'lucide-react';

const nodeTypes = { custom: FlowNode };

const initialNodes: Node[] = [
  {
    id: '1',
    type: 'custom',
    position: { x: 0, y: 120 },
    data: { label: 'Off-chain Valuation', description: 'Bloomberg/Reuters 获取美国国债实时价格', icon: '📊', status: 'pending' },
  },
  {
    id: '2',
    type: 'custom',
    position: { x: 280, y: 0 },
    data: { label: 'Oracle Node A', description: '独立验证价格并签名', icon: '🔐', status: 'pending' },
  },
  {
    id: '3',
    type: 'custom',
    position: { x: 280, y: 120 },
    data: { label: 'Oracle Node B', description: '独立验证价格并签名', icon: '🔐', status: 'pending' },
  },
  {
    id: '4',
    type: 'custom',
    position: { x: 280, y: 240 },
    data: { label: 'Oracle Node C', description: '独立验证价格并签名', icon: '🔐', status: 'pending' },
  },
  {
    id: '5',
    type: 'custom',
    position: { x: 560, y: 120 },
    data: { label: 'Signature Aggregation', description: '收集 ≥3/5 签名，聚合提交', icon: '📦', status: 'pending' },
  },
  {
    id: '6',
    type: 'custom',
    position: { x: 840, y: 40 },
    data: { label: 'On-chain Verification', description: '验证签名 · 心跳检查 · 偏差阈值', icon: '⛓️', status: 'pending' },
  },
  {
    id: '7',
    type: 'custom',
    position: { x: 840, y: 200 },
    data: { label: 'State Update', description: '更新 OracleState PDA 价格数据', icon: '✅', status: 'pending' },
  },
  {
    id: '8',
    type: 'custom',
    position: { x: 1120, y: 120 },
    data: { label: 'NAV Published', description: 'RWA Token 价格已更新，可供 DeFi 协议读取', icon: '🌐', status: 'pending' },
  },
];

const initialEdges: Edge[] = [
  { id: 'e1-2', source: '1', target: '2', animated: false, style: { stroke: '#374151' } },
  { id: 'e1-3', source: '1', target: '3', animated: false, style: { stroke: '#374151' } },
  { id: 'e1-4', source: '1', target: '4', animated: false, style: { stroke: '#374151' } },
  { id: 'e2-5', source: '2', target: '5', animated: false, style: { stroke: '#374151' } },
  { id: 'e3-5', source: '3', target: '5', animated: false, style: { stroke: '#374151' } },
  { id: 'e4-5', source: '4', target: '5', animated: false, style: { stroke: '#374151' } },
  { id: 'e5-6', source: '5', target: '6', animated: false, style: { stroke: '#374151' } },
  { id: 'e5-7', source: '5', target: '7', animated: false, style: { stroke: '#374151' } },
  { id: 'e6-8', source: '6', target: '8', animated: false, style: { stroke: '#374151' } },
  { id: 'e7-8', source: '7', target: '8', animated: false, style: { stroke: '#374151' } },
];

const steps = [
  { nodeIds: ['1'], edgeIds: [], desc: 'Step 1: 从权威数据源获取美国国债实时价格' },
  { nodeIds: ['2', '3', '4'], edgeIds: ['e1-2', 'e1-3', 'e1-4'], desc: 'Step 2: 多个 Oracle 节点独立验证并签名' },
  { nodeIds: ['5'], edgeIds: ['e2-5', 'e3-5', 'e4-5'], desc: 'Step 3: 聚合 ≥3/5 签名' },
  { nodeIds: ['6', '7'], edgeIds: ['e5-6', 'e5-7'], desc: 'Step 4: 链上合约验证签名、心跳、偏差' },
  { nodeIds: ['8'], edgeIds: ['e6-8', 'e7-8'], desc: 'Step 5: NAV 价格更新完成，对外发布' },
];

export default function NAVUpdateFlow() {
  const [nodes, setNodes] = useState(initialNodes);
  const [edges, setEdges] = useState(initialEdges);
  const [currentStep, setCurrentStep] = useState(-1);
  const [playing, setPlaying] = useState(false);

  const resetFlow = useCallback(() => {
    setCurrentStep(-1);
    setPlaying(false);
    setNodes(initialNodes.map(n => ({
      ...n,
      data: { ...n.data, status: 'pending' },
    })));
    setEdges(initialEdges.map(e => ({
      ...e,
      animated: false,
      style: { stroke: '#374151' },
    })));
  }, []);

  const advanceStep = useCallback((step: number) => {
    if (step >= steps.length) {
      setPlaying(false);
      return;
    }

    const s = steps[step];
    setCurrentStep(step);

    setNodes(prev => prev.map(n => ({
      ...n,
      data: {
        ...n.data,
        status: s.nodeIds.includes(n.id)
          ? 'active'
          : steps.slice(0, step).some(ps => ps.nodeIds.includes(n.id))
            ? 'completed'
            : 'pending',
      },
    })));

    setEdges(prev => prev.map(e => {
      const isActive = s.edgeIds.includes(e.id);
      const isCompleted = steps.slice(0, step).some(ps => ps.edgeIds.includes(e.id));
      return {
        ...e,
        animated: isActive,
        style: {
          stroke: isActive ? '#f0b90b' : isCompleted ? '#0ecb81' : '#374151',
          strokeWidth: isActive ? 2 : 1,
        },
      };
    }));
  }, []);

  useEffect(() => {
    if (!playing) return;
    const nextStep = currentStep + 1;
    if (nextStep >= steps.length) {
      // Mark last step as completed
      setNodes(prev => prev.map(n => ({
        ...n,
        data: { ...n.data, status: 'completed' },
      })));
      setEdges(prev => prev.map(e => ({
        ...e,
        animated: false,
        style: { stroke: '#0ecb81' },
      })));
      setPlaying(false);
      return;
    }
    const timer = setTimeout(() => advanceStep(nextStep), 1500);
    return () => clearTimeout(timer);
  }, [playing, currentStep, advanceStep]);

  const startPlay = () => {
    resetFlow();
    setPlaying(true);
    setTimeout(() => advanceStep(0), 300);
  };

  return (
    <Card className="overflow-hidden">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h4 className="font-semibold text-gray-200">NAV Update Pipeline</h4>
          <p className="text-sm text-gray-400">
            {currentStep >= 0 && currentStep < steps.length
              ? steps[currentStep].desc
              : '点击 Play 查看完整更新流程'}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={startPlay}
            disabled={playing}
            className="flex items-center gap-1.5 rounded-lg border border-gold/40 bg-gold/10 px-4 py-2 text-sm text-gold transition-colors hover:bg-gold/20 disabled:opacity-50"
          >
            <Play className="h-4 w-4" /> Play
          </button>
          <button
            onClick={resetFlow}
            className="flex items-center gap-1.5 rounded-lg border border-border/60 bg-surface-light px-3 py-2 text-sm text-gray-400 transition-colors hover:border-gold/30"
          >
            <RotateCcw className="h-4 w-4" /> Reset
          </button>
        </div>
      </div>

      <div className="mb-3 flex gap-2">
        {steps.map((s, i) => (
          <Badge
            key={i}
            label={`Step ${i + 1}`}
            variant={i < currentStep ? 'green' : i === currentStep ? 'gold' : 'gray'}
          />
        ))}
      </div>

      <div className="h-[400px] rounded-lg border border-border/40 bg-[#060d18]">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          fitView
          fitViewOptions={{ padding: 0.3 }}
          nodesDraggable={false}
          nodesConnectable={false}
          elementsSelectable={false}
          panOnDrag
          zoomOnScroll
          minZoom={0.5}
          maxZoom={1.5}
          proOptions={{ hideAttribution: true }}
        >
          <Background variant={BackgroundVariant.Dots} gap={20} size={1} color="#1f2937" />
          <Controls
            showInteractive={false}
            className="!bg-surface !border-border/60 !rounded-lg [&>button]:!bg-surface [&>button]:!border-border/40 [&>button]:!text-gray-400"
          />
        </ReactFlow>
      </div>
    </Card>
  );
}
