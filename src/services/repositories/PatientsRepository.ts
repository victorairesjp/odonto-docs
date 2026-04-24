import { supabase } from '@/lib/supabase';
import type { Patient, UUID } from '@/types';

export class PatientsRepository {
  async list(dentistId: UUID): Promise<Patient[]> {
    const { data, error } = await supabase
      .from('patients')
      .select('*')
      .eq('dentist_id', dentistId)
      .order('full_name');
    if (error) throw error;
    return (data ?? []) as Patient[];
  }

  async getById(id: UUID): Promise<Patient | null> {
    const { data, error } = await supabase
      .from('patients')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    if (error) throw error;
    return (data as Patient) ?? null;
  }

  async create(
    payload: Omit<Patient, 'id' | 'created_at' | 'updated_at'>,
  ): Promise<Patient> {
    const { data, error } = await supabase
      .from('patients')
      .insert(payload)
      .select('*')
      .single();
    if (error) throw error;
    return data as Patient;
  }

  async update(id: UUID, patch: Partial<Patient>): Promise<Patient> {
    const { data, error } = await supabase
      .from('patients')
      .update(patch)
      .eq('id', id)
      .select('*')
      .single();
    if (error) throw error;
    return data as Patient;
  }

  async remove(id: UUID): Promise<void> {
    const { error } = await supabase.from('patients').delete().eq('id', id);
    if (error) throw error;
  }
}

export const patientsRepository = new PatientsRepository();
