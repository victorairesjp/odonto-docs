import type { DocumentKind, TemplateVariableType } from '@/types';

export const DOCUMENT_KIND_LABEL: Record<DocumentKind, string> = {
  PRONTUARIO: 'Prontuário',
  RECIBO: 'Recibo',
  TCLE: 'TCLE',
  CONTRATO_SERVICO: 'Contrato de Serviço',
};

export const DOCUMENT_KINDS: DocumentKind[] = [
  'PRONTUARIO',
  'RECIBO',
  'TCLE',
  'CONTRATO_SERVICO',
];

export const VARIABLE_TYPE_LABEL: Record<TemplateVariableType, string> = {
  string: 'Texto',
  number: 'Número',
  date: 'Data',
  boolean: 'Sim/Não',
  cpf: 'CPF',
  cep: 'CEP',
  phone: 'Telefone',
};

export const VARIABLE_TYPES: TemplateVariableType[] = [
  'string',
  'number',
  'date',
  'boolean',
  'cpf',
  'cep',
  'phone',
];

/** Heurística simples para inferir o tipo a partir da chave. */
export function inferVariableType(key: string): TemplateVariableType {
  const k = key.toUpperCase();
  if (k.includes('CPF')) return 'cpf';
  if (k.includes('CEP')) return 'cep';
  if (k.includes('TELEFONE') || k.includes('PHONE')) return 'phone';
  if (
    k.includes('DATA') ||
    k.includes('DATE') ||
    k.includes('NASCIMENTO')
  )
    return 'date';
  if (
    k.includes('VALOR') ||
    k.includes('PRECO') ||
    k.includes('QTD') ||
    k.includes('QUANTIDADE')
  )
    return 'number';
  return 'string';
}

export interface TemplateSection {
  title: string;
  keys: string[];
}

export const PRONTUARIO_SECTIONS: TemplateSection[] = [
  {
    title: 'Dados da consulta',
    keys: ['DATA_PRIMEIRA_CONSULTA', 'MOTIVO_CONSULTA', 'EXPECTATIVA', 'ULTIMA_VISITA'],
  },
  {
    title: 'Dados do paciente',
    keys: [
      'NOME_PACIENTE', 'CPF_PACIENTE', 'RG_PACIENTE', 'DATA_NASCIMENTO', 'IDADE',
      'SEXO', 'ESTADO_CIVIL', 'NACIONALIDADE', 'PROFISSAO', 'COMO_CONHECEU',
      'ENDERECO', 'BAIRRO', 'CEP', 'CIDADE', 'UF', 'TELEFONE', 'EMAIL',
    ],
  },
  {
    title: 'Responsável (menores de 18 anos)',
    keys: ['RESPONSAVEL_NOME', 'RESPONSAVEL_RG', 'RESPONSAVEL_CPF', 'RESPONSAVEL_TELEFONE', 'RESPONSAVEL_ESTADO_CIVIL'],
  },
  {
    title: 'Anamnese e questionário de saúde',
    keys: ['QUESTIONARIO_SAUDE', 'HABITOS', 'ANTECEDENTES_FAMILIARES', 'OBSERVACOES_CLINICAS'],
  },
  {
    title: 'Exame intrabucal',
    keys: ['HISTORIA_BUCAL', 'LABIOS', 'GENGIVA', 'PALATO_DURO', 'PALATO_MOLE', 'LINGUA', 'ASSOALHO_BUCAL'],
  },
  {
    title: 'Plano de tratamento',
    keys: ['PLANO_OPCAO1', 'PLANO_OPCAO2', 'PLANO_ESCOLHIDO', 'EVOLUCAO', 'ORCAMENTO'],
  },
  {
    title: 'Profissional e assinatura',
    keys: ['NOME_DENTISTA', 'CRO_DENTISTA', 'CIDADE_CONSULTORIO', 'DATA_ASSINATURA'],
  },
];

/** Converte chave em label amigável: NOME_PACIENTE → "Nome Paciente". */
export function keyToLabel(key: string): string {
  return key
    .toLowerCase()
    .split(/[_\s]+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}
