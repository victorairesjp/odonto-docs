import { supabase } from '@/lib/supabase';
import type { Dentist, UUID } from '@/types';

export class DentistsRepository {
  async getById(id: UUID): Promise<Dentist | null> {
    const { data, error } = await supabase
      .from('dentists')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    if (error) throw error;
    return (data as Dentist) ?? null;
  }

  async update(id: UUID, patch: Partial<Dentist>): Promise<Dentist> {
    const { data, error } = await supabase
      .from('dentists')
      .update(patch)
      .eq('id', id)
      .select('*')
      .single();
    if (error) throw error;
    return data as Dentist;
  }
}

export const dentistsRepository = new DentistsRepository();
