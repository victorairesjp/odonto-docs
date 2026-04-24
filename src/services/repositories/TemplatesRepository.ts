import { supabase } from '@/lib/supabase';
import type { DocumentKind, DocumentTemplate, UUID } from '@/types';

export class TemplatesRepository {
  async list(dentistId: UUID, kind?: DocumentKind): Promise<DocumentTemplate[]> {
    let query = supabase
      .from('document_templates')
      .select('*')
      .or(`dentist_id.eq.${dentistId},dentist_id.is.null`)
      .eq('is_active', true);
    if (kind) query = query.eq('kind', kind);
    const { data, error } = await query.order('title');
    if (error) throw error;
    return (data ?? []) as DocumentTemplate[];
  }

  async getById(id: UUID): Promise<DocumentTemplate | null> {
    const { data, error } = await supabase
      .from('document_templates')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    if (error) throw error;
    return (data as DocumentTemplate) ?? null;
  }
}

export const templatesRepository = new TemplatesRepository();
