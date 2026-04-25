import { useCallback, useEffect, useState } from 'react';
import { evolucoesRepository } from '@/services/repositories';
import type { EvolucaoProntuario, UUID } from '@/types';

export function useEvolucoes(pacienteId: UUID | undefined) {
  const [evolucoes, setEvolucoes] = useState<EvolucaoProntuario[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refresh = useCallback(async () => {
    if (!pacienteId) return;
    setLoading(true);
    setError(null);
    try {
      setEvolucoes(await evolucoesRepository.list(pacienteId));
    } catch (e) {
      setError(e as Error);
    } finally {
      setLoading(false);
    }
  }, [pacienteId]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { evolucoes, loading, error, refresh };
}
