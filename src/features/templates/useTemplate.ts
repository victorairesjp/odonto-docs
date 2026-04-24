import { useCallback, useEffect, useState } from 'react';
import { templatesRepository } from '@/services/repositories';
import type { DocumentTemplate } from '@/types';

export function useTemplate(id: string | undefined) {
  const [template, setTemplate] = useState<DocumentTemplate | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const load = useCallback(async () => {
    if (!id) {
      setTemplate(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await templatesRepository.getById(id);
      setTemplate(data);
    } catch (e) {
      setError(e as Error);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  return { template, loading, error, reload: load };
}
