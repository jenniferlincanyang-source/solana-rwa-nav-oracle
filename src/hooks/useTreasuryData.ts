'use client';

import { useState, useEffect, useCallback } from 'react';
import type { TreasuryApiResponse, DataSourceStatus } from '@/lib/types';
import { fetchTreasuryData } from '@/lib/treasury-api';

interface UseTreasuryDataReturn {
  data: TreasuryApiResponse | null;
  status: DataSourceStatus;
  error: string | null;
  refetch: () => void;
}

export function useTreasuryData(autoRefreshMs = 5 * 60 * 1000): UseTreasuryDataReturn {
  const [data, setData] = useState<TreasuryApiResponse | null>(null);
  const [status, setStatus] = useState<DataSourceStatus>('loading');
  const [error, setError] = useState<string | null>(null);

  const doFetch = useCallback(async () => {
    try {
      setStatus('loading');
      const result = await fetchTreasuryData();
      setData(result);
      setError(null);

      switch (result.source) {
        case 'fred':
          setStatus('live-fred');
          break;
        case 'fiscal':
          setStatus('live-fiscal');
          break;
        default:
          setStatus('simulated');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch');
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    doFetch();
    const id = setInterval(doFetch, autoRefreshMs);
    return () => clearInterval(id);
  }, [doFetch, autoRefreshMs]);

  return { data, status, error, refetch: doFetch };
}
