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

  async create(
    payload: Omit<DocumentTemplate, 'id' | 'created_at' | 'updated_at'>,
  ): Promise<DocumentTemplate> {
    const { data, error } = await supabase
      .from('document_templates')
      .insert(payload)
      .select('*')
      .single();
    if (error) throw error;
    return data as DocumentTemplate;
  }

  async update(
    id: UUID,
    patch: Partial<DocumentTemplate>,
  ): Promise<DocumentTemplate> {
    const { data, error } = await supabase
      .from('document_templates')
      .update(patch)
      .eq('id', id)
      .select('*')
      .single();
    if (error) throw error;
    return data as DocumentTemplate;
  }

  async remove(id: UUID): Promise<void> {
    // Soft delete: marca is_active=false para preservar histórico.
    const { error } = await supabase
      .from('document_templates')
      .update({ is_active: false })
      .eq('id', id);
    if (error) throw error;
  }

  async clone(
    sourceId: UUID,
    dentistId: UUID,
    overrides: Partial<DocumentTemplate> = {},
  ): Promise<DocumentTemplate> {
    const source = await this.getById(sourceId);
    if (!source) throw new Error('Template de origem não encontrado');
    const { id: _id, created_at: _c, updated_at: _u, ...rest } = source;
    return this.create({
      ...rest,
      dentist_id: dentistId,
      title: overrides.title ?? `${source.title} (cópia)`,
      version: 1,
      is_active: true,
      ...overrides,
    });
  }
}

export const templatesRepository = new TemplatesRepository();
