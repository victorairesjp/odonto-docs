import type {
  DentistSignaturePayload,
  PatientSignaturePayload,
} from '@/types';
import type {
  CapturePatientSignatureInput,
  SignAsDentistInput,
  SignatureService,
  SignedPdfResult,
} from './SignatureService';

export class MockSignatureService implements SignatureService {
  async capturePatientSignature(
    input: CapturePatientSignatureInput,
  ): Promise<PatientSignaturePayload> {
    if (!input.signatureDataUrl.startsWith('data:image/')) {
      throw new Error('Assinatura inválida: esperado dataURL de imagem.');
    }
    return {
      dataUrl: input.signatureDataUrl,
      signedAt: new Date().toISOString(),
      ip: input.ip,
      userAgent: input.userAgent,
    };
  }

  async signAsDentist(input: SignAsDentistInput): Promise<SignedPdfResult> {
    if (!input.certificatePin) {
      throw new Error('PIN do certificado é obrigatório no mock.');
    }
    const signaturePayload: DentistSignaturePayload = {
      providerId: 'mock-icp-brasil',
      certSubject: 'CN=DENTISTA TESTE:00000000000',
      signedAt: new Date().toISOString(),
      signatureRef: crypto.randomUUID(),
    };
    return { signedPdfBlob: input.pdfBlob, signaturePayload };
  }

  async verify(_pdfBlob: Blob) {
    return { valid: true, details: 'mock — sem verificação real' };
  }
}

export const mockSignatureService = new MockSignatureService();
