import { useCallback, useEffect, useState } from 'react';
import { templatesRepository } from '@/services/repositories';
import { useAuth } from '@/features/auth';
import type { DocumentKind, DocumentTemplate } from '@/types';

export function useTemplates(kind?: DocumentKind) {
  const { user } = useAuth();
  const [templates, setTemplates] = useState<DocumentTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refresh = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const data = await templatesRepository.list(user.id, kind);
      setTemplates(data);
    } catch (e) {
      setError(e as Error);
    } finally {
      setLoading(false);
    }
  }, [user, kind]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const remove = useCallback(async (id: string) => {
    await templatesRepository.remove(id);
    setTemplates((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return { templates, loading, error, refresh, remove };
}
