'use client';

import SectionWrapper from '@/components/layout/SectionWrapper';
import OracleOverview from './OracleOverview';
import PriceFeedSimulator from './PriceFeedSimulator';
import YieldCurve from './YieldCurve';
import HeartbeatMonitor from './HeartbeatMonitor';
import DeviationThreshold from './DeviationThreshold';
import MultiSigPanel from './MultiSigPanel';
import OracleCodeSnippet from './OracleCodeSnippet';
import { useOracleStore } from '@/stores/oracle-store';

export default function OracleSection() {
  const treasuryYields = useOracleStore(s => s.treasuryYields);

  return (
    <SectionWrapper
      id="oracle"
      title="NAV Oracle 工作原理"
      subtitle="链下美国国债价格如何通过 Oracle 安全地更新到链上"
    >
      <OracleOverview />
      <YieldCurve yields={treasuryYields} />
      <PriceFeedSimulator />
      <div className="mb-8 grid gap-4 md:grid-cols-3">
        <HeartbeatMonitor />
        <DeviationThreshold />
        <MultiSigPanel />
      </div>
      <OracleCodeSnippet />
    </SectionWrapper>
  );
}
