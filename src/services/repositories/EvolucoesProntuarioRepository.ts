import { supabase } from '@/lib/supabase';
import type { EvolucaoProntuario, UUID } from '@/types';

async function hashSHA256(text: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export class EvolucoesProntuarioRepository {
  async list(pacienteId: UUID): Promise<EvolucaoProntuario[]> {
    const { data, error } = await supabase
      .from('evolucoes_prontuario')
      .select('*')
      .eq('paciente_id', pacienteId)
      .order('data_registro', { ascending: false });
    if (error) throw error;
    return (data ?? []) as EvolucaoProntuario[];
  }

  async create(
    payload: Pick<EvolucaoProntuario, 'paciente_id' | 'dentista_id' | 'conteudo_clinico'>,
  ): Promise<EvolucaoProntuario> {
    const { data, error } = await supabase
      .from('evolucoes_prontuario')
      .insert({ ...payload, status: 'rascunho' })
      .select('*')
      .single();
    if (error) throw error;
    return data as EvolucaoProntuario;
  }

  /** Atualiza conteúdo — permitido apenas para status 'rascunho' (trigger garante no DB). */
  async updateRascunho(id: UUID, conteudo_clinico: string): Promise<EvolucaoProntuario> {
    const { data, error } = await supabase
      .from('evolucoes_prontuario')
      .update({ conteudo_clinico })
      .eq('id', id)
      .select('*')
      .single();
    if (error) throw error;
    return data as EvolucaoProntuario;
  }

  /**
   * Finaliza a evolução: computa hash SHA-256 do conteúdo e seta status = 'finalizado'.
   * Após isso o trigger de banco impede qualquer alteração.
   * O hash_assinatura aqui é de integridade de conteúdo; será substituído pela
   * assinatura CFO_ID na próxima etapa de integração.
   */
  async finalize(id: UUID, conteudo_clinico: string): Promise<EvolucaoProntuario> {
    const hash_assinatura = await hashSHA256(conteudo_clinico);
    const { data, error } = await supabase
      .from('evolucoes_prontuario')
      .update({ status: 'finalizado', hash_assinatura })
      .eq('id', id)
      .select('*')
      .single();
    if (error) throw error;
    return data as EvolucaoProntuario;
  }
}

export const evolucoesRepository = new EvolucoesProntuarioRepository();
