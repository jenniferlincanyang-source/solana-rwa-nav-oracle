'use client';

import dynamic from 'next/dynamic';

// Dynamic import to avoid SSR issues with wallet adapter
const WalletMultiButtonDynamic = dynamic(
  async () => (await import('@solana/wallet-adapter-react-ui')).WalletMultiButton,
  { ssr: false }
);

export default function WalletButton() {
  return (
    <WalletMultiButtonDynamic
      style={{
        backgroundColor: 'rgba(240, 185, 11, 0.1)',
        border: '1px solid rgba(240, 185, 11, 0.3)',
        borderRadius: '0.5rem',
        fontSize: '0.8rem',
        height: '2rem',
        padding: '0 0.75rem',
        color: '#f0b90b',
      }}
    />
  );
}
