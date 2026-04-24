import { useCallback, useEffect, useState } from 'react';
import { patientsRepository } from '@/services/repositories';
import { useAuth } from '@/features/auth';
import type { Patient } from '@/types';

export function usePatients() {
  const { user } = useAuth();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refresh = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const data = await patientsRepository.list(user.id);
      setPatients(data);
    } catch (e) {
      setError(e as Error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const remove = useCallback(
    async (id: string) => {
      await patientsRepository.remove(id);
      setPatients((prev) => prev.filter((p) => p.id !== id));
    },
    [],
  );

  return { patients, loading, error, refresh, remove };
}
