import { Connection, PublicKey } from '@solana/web3.js';
import { SOLANA_DEVNET_RPC, ORACLE_PROGRAM_ID } from './constants';
import type { OnChainOracleState } from './types';

let connection: Connection | null = null;

export function getConnection(): Connection {
  if (!connection) {
    connection = new Connection(SOLANA_DEVNET_RPC, 'confirmed');
  }
  return connection;
}

export function getOracleProgramId(): PublicKey | null {
  if (!ORACLE_PROGRAM_ID) return null;
  try {
    return new PublicKey(ORACLE_PROGRAM_ID);
  } catch {
    return null;
  }
}

export function deriveOraclePDA(programId: PublicKey): [PublicKey, number] {
  return PublicKey.findProgramAddressSync(
    [Buffer.from('oracle_state')],
    programId
  );
}

export function deriveWhitelistPDA(programId: PublicKey): [PublicKey, number] {
  return PublicKey.findProgramAddressSync(
    [Buffer.from('whitelist')],
    programId
  );
}

export async function checkProgramDeployed(): Promise<boolean> {
  const programId = getOracleProgramId();
  if (!programId) return false;

  try {
    const conn = getConnection();
    const info = await conn.getAccountInfo(programId);
    return info !== null && info.executable;
  } catch {
    return false;
  }
}

export async function readOracleState(): Promise<OnChainOracleState | null> {
  const programId = getOracleProgramId();
  if (!programId) return null;

  try {
    const conn = getConnection();
    const [pda] = deriveOraclePDA(programId);
    const info = await conn.getAccountInfo(pda);
    if (!info) return null;

    // Decode account data (Anchor discriminator = 8 bytes)
    const data = info.data.slice(8);
    // Simplified decoding — in production use Anchor's IDL decoder
    return {
      authority: new PublicKey(data.slice(0, 32)).toBase58(),
      currentPrice: Number(data.readBigUInt64LE(32)) / 1e6,
      previousPrice: Number(data.readBigUInt64LE(40)) / 1e6,
      lastUpdate: Number(data.readBigInt64LE(48)),
      updateCount: Number(data.readBigUInt64LE(56)),
      minSigners: data[64],
      maxStaleness: Number(data.readBigInt64LE(65)),
      maxDeviationBps: data.readUInt16LE(73),
      authorizedSigners: [],
    };
  } catch {
    return null;
  }
}
