'use client';
import { useEffect, useState } from 'react';
import { apiGet } from '@/lib/api';

// Fetch on mount and whenever path/params change. Keeps previous data while reloading.
export function useApi(path, params) {
  const key = `${path}?${JSON.stringify(params || {})}`;
  const [state, setState] = useState({ data: null, error: null, loading: true });
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    const ctrl = new AbortController();
    setState((s) => ({ ...s, loading: true, error: null }));
    apiGet(path, params, { signal: ctrl.signal })
      .then((data) => setState({ data, error: null, loading: false }))
      .catch((error) => {
        if (error.name !== 'AbortError') setState({ data: null, error, loading: false });
      });
    return () => ctrl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, nonce]);

  return { ...state, reload: () => setNonce((n) => n + 1) };
}
