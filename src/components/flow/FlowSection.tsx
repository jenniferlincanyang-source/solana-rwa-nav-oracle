'use client';

import SectionWrapper from '@/components/layout/SectionWrapper';
import NAVUpdateFlow from './NAVUpdateFlow';

export default function FlowSection() {
  return (
    <SectionWrapper
      id="flow"
      title="NAV 更新流程"
      subtitle="链下估值 → 数据签名 → 链上验证 → 状态更新 完整闭环"
    >
      <NAVUpdateFlow />
    </SectionWrapper>
  );
}
