'use client';

import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Hero from '@/components/hero/Hero';
import OracleSection from '@/components/oracle/OracleSection';
import ComplianceSection from '@/components/compliance/ComplianceSection';
import FlowSection from '@/components/flow/FlowSection';

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <OracleSection />
        <ComplianceSection />
        <FlowSection />
      </main>
      <Footer />
    </>
  );
}
