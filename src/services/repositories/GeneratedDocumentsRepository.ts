import { supabase } from '@/lib/supabase';
import type { GeneratedDocument, UUID } from '@/types';

export class GeneratedDocumentsRepository {
  async listByPatient(patientId: UUID): Promise<GeneratedDocument[]> {
    const { data, error } = await supabase
      .from('generated_documents')
      .select('*')
      .eq('patient_id', patientId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data ?? []) as GeneratedDocument[];
  }

  async create(
    payload: Omit<GeneratedDocument, 'id' | 'created_at' | 'updated_at'>,
  ): Promise<GeneratedDocument> {
    const { data, error } = await supabase
      .from('generated_documents')
      .insert(payload)
      .select('*')
      .single();
    if (error) throw error;
    return data as GeneratedDocument;
  }

  async update(
    id: UUID,
    patch: Partial<GeneratedDocument>,
  ): Promise<GeneratedDocument> {
    const { data, error } = await supabase
      .from('generated_documents')
      .update(patch)
      .eq('id', id)
      .select('*')
      .single();
    if (error) throw error;
    return data as GeneratedDocument;
  }
}

export const generatedDocumentsRepository = new GeneratedDocumentsRepository();
