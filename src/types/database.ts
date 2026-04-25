export type UUID = string;
export type ISODateString = string;

export type DocumentKind =
  | 'PRONTUARIO'
  | 'RECIBO'
  | 'TCLE'
  | 'CONTRATO_SERVICO';

export type DocumentStatus =
  | 'DRAFT'
  | 'AWAITING_PATIENT_SIGNATURE'
  | 'AWAITING_DENTIST_SIGNATURE'
  | 'COMPLETED'
  | 'CANCELED';

export interface Address {
  street?: string;
  number?: string;
  complement?: string;
  district?: string;
  city?: string;
  state?: string;
  zip?: string;
}

export interface EmergencyContact {
  name: string;
  relationship?: string;
  phone: string;
}

export interface MedicalHistory {
  allergies?: string[];
  medications?: string[];
  conditions?: string[];
  notes?: string;
}

export interface Dentist {
  id: UUID;
  full_name: string;
  cro_number: string;
  cro_state: string;
  cpf: string | null;
  phone: string | null;
  clinic_name: string | null;
  clinic_address: Address | null;
  signature_cert: Record<string, unknown> | null;
  created_at: ISODateString;
  updated_at: ISODateString;
}

export interface Patient {
  id: UUID;
  dentist_id: UUID;
  full_name: string;
  cpf: string | null;
  rg: string | null;
  birth_date: string | null;
  gender: string | null;
  email: string | null;
  phone: string | null;
  address: Address | null;
  emergency_contact: EmergencyContact | null;
  medical_history: MedicalHistory | null;
  notes: string | null;
  created_at: ISODateString;
  updated_at: ISODateString;
}

export interface DocumentTemplate {
  id: UUID;
  dentist_id: UUID | null;
  kind: DocumentKind;
  title: string;
  description: string | null;
  body: string;
  variables: TemplateVariable[];
  pdf_options: PdfOptions;
  version: number;
  is_active: boolean;
  created_at: ISODateString;
  updated_at: ISODateString;
}

export interface PatientSignaturePayload {
  dataUrl: string;
  signedAt: ISODateString;
  ip?: string;
  userAgent?: string;
}

export interface DentistSignaturePayload {
  providerId: string;
  certSubject: string;
  signedAt: ISODateString;
  signatureRef: string;
}

export interface GeneratedDocument {
  id: UUID;
  dentist_id: UUID;
  patient_id: UUID;
  template_id: UUID | null;
  template_version: number;
  kind: DocumentKind;
  title: string;
  rendered_body: string;
  data_snapshot: Record<string, unknown>;
  pdf_storage_path: string | null;
  pdf_hash_sha256: string | null;
  status: DocumentStatus;
  patient_signature: PatientSignaturePayload | null;
  patient_signed_at: ISODateString | null;
  dentist_signature: DentistSignaturePayload | null;
  dentist_signed_at: ISODateString | null;
  signed_pdf_storage_path: string | null;
  created_at: ISODateString;
  updated_at: ISODateString;
}

export type EvolucaoStatus = 'rascunho' | 'finalizado';

export interface EvolucaoProntuario {
  id: UUID;
  paciente_id: UUID;
  dentista_id: UUID;
  conteudo_clinico: string;
  data_registro: ISODateString;
  status: EvolucaoStatus;
  hash_assinatura: string | null;
}

// Template engine types
export type TemplateVariableType =
  | 'string'
  | 'number'
  | 'date'
  | 'boolean'
  | 'cpf'
  | 'cep'
  | 'phone';

export interface TemplateVariable {
  key: string;
  label: string;
  type: TemplateVariableType;
  required: boolean;
  defaultValue?: string | number | boolean;
  description?: string;
}

export interface PdfOptions {
  pageSize?: 'A4' | 'LETTER' | 'LEGAL';
  pageMargins?: [number, number, number, number];
  headerText?: string;
  footerText?: string;
  fontSize?: number;
}
