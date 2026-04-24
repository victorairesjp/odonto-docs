import { useCallback, useEffect, useState } from 'react';
import { dentistsRepository } from '@/services/repositories';
import type { Dentist } from '@/types';
import { useAuth } from './useAuth';

export function useDentistProfile() {
  const { user } = useAuth();
  const [dentist, setDentist] = useState<Dentist | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const load = useCallback(async () => {
    if (!user) {
      setDentist(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      setDentist(await dentistsRepository.getById(user.id));
    } catch (e) {
      setError(e as Error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void load();
  }, [load]);

  return { dentist, loading, error, reload: load };
}
