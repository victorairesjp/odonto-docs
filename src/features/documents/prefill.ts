import type { Dentist, Patient, TemplateVariable } from '@/types';
import { computeAge, formatDatePtBR, todayISO } from '@/utils/format';

export type Prefill = Record<string, string>;

/**
 * Monta o mapa de variáveis já pré-preenchido a partir do paciente e do
 * dentista autenticado. Só preenche chaves conhecidas; o formulário cobre o
 * restante.
 */
export function buildDocumentPrefill(
  patient: Patient,
  dentist: Dentist | null,
  schema: TemplateVariable[],
): Prefill {
  const addr = patient.address ?? {};
  const addressLine = [addr.street, addr.number, addr.complement]
    .filter(Boolean)
    .join(', ');

  const map: Prefill = {
    NOME_PACIENTE: patient.full_name ?? '',
    CPF_PACIENTE: patient.cpf ?? '',
    RG_PACIENTE: patient.rg ?? '',
    DATA_NASCIMENTO: formatDatePtBR(patient.birth_date),
    IDADE:
      computeAge(patient.birth_date) !== null
        ? String(computeAge(patient.birth_date))
        : '',
    SEXO: patient.gender ?? '',
    TELEFONE: patient.phone ?? '',
    EMAIL: patient.email ?? '',
    ENDERECO: addressLine,
    BAIRRO: addr.district ?? '',
    CEP: addr.zip ?? '',
    CIDADE: addr.city ?? '',
    UF: addr.state ?? '',
    NOME_DENTISTA: dentist?.full_name ?? '',
    CRO_DENTISTA: dentist
      ? `${dentist.cro_state} ${dentist.cro_number}`
      : '',
    CIDADE_CONSULTORIO: dentist?.clinic_address?.city ?? '',
    DATA_ASSINATURA: todayISO(),
    DATA_PRIMEIRA_CONSULTA: todayISO(),
  };

  // Só retorna chaves que o template realmente declara.
  const known = new Set(schema.map((v) => v.key));
  const prefill: Prefill = {};
  for (const [k, v] of Object.entries(map)) {
    if (known.has(k)) prefill[k] = v;
  }
  // Garante que todas as variáveis do schema existam como string ''
  for (const v of schema) {
    if (!(v.key in prefill)) prefill[v.key] = '';
  }
  return prefill;
}
