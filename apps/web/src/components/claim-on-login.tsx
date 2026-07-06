'use client';

import { useEffect } from 'react';
import { reconcileAnonymous } from '@/lib/actions';

/**
 * Fires once on load for signed-in users: if a guest cookie is still present,
 * the server action merges that guest's data into the account and clears it.
 */
export function ClaimOnLogin() {
  useEffect(() => {
    reconcileAnonymous().catch(() => {
      /* best-effort */
    });
  }, []);
  return null;
}
