import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/features/auth';
import type { DocumentKind, DocumentStatus, GeneratedDocument, UUID } from '@/types';

export interface DocumentFilter {
  patientId?: UUID;
  kind?: DocumentKind;
  status?: DocumentStatus;
}

export function useGeneratedDocuments(filter: DocumentFilter = {}) {
  const { user } = useAuth();
  const [docs, setDocs] = useState<GeneratedDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refresh = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      let q = supabase
        .from('generated_documents')
        .select('*')
        .eq('dentist_id', user.id)
        .order('created_at', { ascending: false });
      if (filter.patientId) q = q.eq('patient_id', filter.patientId);
      if (filter.kind) q = q.eq('kind', filter.kind);
      if (filter.status) q = q.eq('status', filter.status);
      const { data, error: err } = await q;
      if (err) throw err;
      setDocs((data ?? []) as GeneratedDocument[]);
    } catch (e) {
      setError(e as Error);
    } finally {
      setLoading(false);
    }
  }, [user, filter.patientId, filter.kind, filter.status]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { docs, loading, error, refresh };
}

export function useGeneratedDocument(id: string | undefined) {
  const [doc, setDoc] = useState<GeneratedDocument | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const load = useCallback(async () => {
    if (!id) {
      setDoc(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const { data, error: err } = await supabase
        .from('generated_documents')
        .select('*')
        .eq('id', id)
        .maybeSingle();
      if (err) throw err;
      setDoc((data as GeneratedDocument) ?? null);
    } catch (e) {
      setError(e as Error);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  return { doc, loading, error, reload: load };
}
