'use client';

import SectionWrapper from '@/components/layout/SectionWrapper';
import ComplianceOverview from './ComplianceOverview';
import WhitelistDemo from './WhitelistDemo';
import TransferHookDemo from './TransferHookDemo';
import ComplianceCodeSnippet from './ComplianceCodeSnippet';

export default function ComplianceSection() {
  return (
    <SectionWrapper
      id="compliance"
      title="Compliance Gateway"
      subtitle="非白名单地址如何在代码层面被拦截 — Token-2022 Transfer Hook 机制"
    >
      <ComplianceOverview />
      <TransferHookDemo />
      <WhitelistDemo />
      <ComplianceCodeSnippet />
    </SectionWrapper>
  );
}
