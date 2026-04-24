import type {
  DentistSignaturePayload,
  PatientSignaturePayload,
  UUID,
} from '@/types';

export interface CapturePatientSignatureInput {
  documentId: UUID;
  signatureDataUrl: string;        // PNG/SVG capturado no canvas
  ip?: string;
  userAgent?: string;
}

export interface SignAsDentistInput {
  documentId: UUID;
  pdfBlob: Blob;
  certificatePin?: string;         // ou token, conforme o provedor
}

export interface SignedPdfResult {
  signedPdfBlob: Blob;
  signaturePayload: DentistSignaturePayload;
}

/**
 * Adapter para provedores de assinatura.
 * Implementações futuras: ICPBrasilSignatureService, CFOIDSignatureService.
 */
export interface SignatureService {
  capturePatientSignature(
    input: CapturePatientSignatureInput,
  ): Promise<PatientSignaturePayload>;

  signAsDentist(input: SignAsDentistInput): Promise<SignedPdfResult>;

  /** Verifica integridade/validade de um PDF previamente assinado. */
  verify(pdfBlob: Blob): Promise<{ valid: boolean; details?: string }>;
}
