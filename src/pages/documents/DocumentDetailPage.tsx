import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { ArrowLeft, CheckCircle, Download, PenLine, XCircle } from 'lucide-react';
import { useGeneratedDocument } from '@/features/documents';
import { DOCUMENT_KIND_LABEL } from '@/features/templates';
import { usePatient } from '@/features/patients';
import { generatedDocumentsRepository } from '@/services/repositories';
import { documentGenerator } from '@/services/document';
import { mockSignatureService } from '@/services/signature';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { SignatureCanvas, type SignatureCanvasHandle } from '@/components/ui/signature-canvas';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { formatDatePtBR } from '@/utils/format';
import type { DocumentStatus } from '@/types';

const STATUS_LABEL: Record<DocumentStatus, string> = {
  DRAFT: 'Rascunho',
  AWAITING_PATIENT_SIGNATURE: 'Aguardando assinatura do paciente',
  AWAITING_DENTIST_SIGNATURE: 'Aguardando assinatura do dentista',
  COMPLETED: 'Concluído',
  CANCELED: 'Cancelado',
};

const STATUS_CLASS: Record<DocumentStatus, string> = {
  DRAFT: 'bg-muted text-muted-foreground',
  AWAITING_PATIENT_SIGNATURE: 'bg-yellow-100 text-yellow-800',
  AWAITING_DENTIST_SIGNATURE: 'bg-blue-100 text-blue-800',
  COMPLETED: 'bg-green-100 text-green-800',
  CANCELED: 'bg-red-100 text-red-600',
};

export function DocumentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { doc, loading, error, reload } = useGeneratedDocument(id);
  const { patient } = usePatient(doc?.patient_id);

  const [pdfLoading, setPdfLoading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [canceling, setCanceling] = useState(false);
  const [sendingToPatient, setSendingToPatient] = useState(false);
  const [signingPatient, setSigningPatient] = useState(false);
  const [signingDentist, setSigningDentist] = useState(false);

  const patientCanvasRef = useRef<SignatureCanvasHandle>(null);
  const dentistCanvasRef = useRef<SignatureCanvasHandle>(null);

  useEffect(
    () => () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    },
    [previewUrl],
  );

  const handleGeneratePdf = async () => {
    if (!doc) return;
    setPdfLoading(true);
    try {
      const blob = await documentGenerator.renderFromRendered(doc.title, doc.rendered_body);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(URL.createObjectURL(blob));
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setPdfLoading(false);
    }
  };

  const handleDownload = () => {
    if (!previewUrl || !doc) return;
    const a = document.createElement('a');
    a.href = previewUrl;
    a.download = `${doc.title}.pdf`;
    a.click();
  };

  const handleSendToPatient = async () => {
    if (!doc) return;
    setSendingToPatient(true);
    try {
      await generatedDocumentsRepository.update(doc.id, {
        status: 'AWAITING_PATIENT_SIGNATURE',
      });
      toast.success('Documento pronto para assinatura do paciente');
      await reload();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSendingToPatient(false);
    }
  };

  const handlePatientSign = async () => {
    if (!doc) return;
    const canvas = patientCanvasRef.current;
    if (!canvas || canvas.isEmpty()) {
      toast.error('Peça ao paciente para assinar no campo acima.');
      return;
    }
    setSigningPatient(true);
    try {
      const dataUrl = canvas.getDataUrl();
      const payload = await mockSignatureService.capturePatientSignature({
        documentId: doc.id,
        signatureDataUrl: dataUrl,
        userAgent: navigator.userAgent,
      });
      await generatedDocumentsRepository.update(doc.id, {
        patient_signature: payload,
        patient_signed_at: payload.signedAt,
        status: 'AWAITING_DENTIST_SIGNATURE',
      });
      toast.success('Assinatura do paciente registrada');
      await reload();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSigningPatient(false);
    }
  };

  const handleDentistSign = async () => {
    if (!doc) return;
    const canvas = dentistCanvasRef.current;
    if (!canvas || canvas.isEmpty()) {
      toast.error('Assine no campo acima para confirmar.');
      return;
    }
    setSigningDentist(true);
    try {
      const blob = await documentGenerator.renderFromRendered(doc.title, doc.rendered_body);
      const { signaturePayload } = await mockSignatureService.signAsDentist({
        documentId: doc.id,
        pdfBlob: blob,
        certificatePin: 'mock',
      });
      await generatedDocumentsRepository.update(doc.id, {
        dentist_signature: signaturePayload,
        dentist_signed_at: signaturePayload.signedAt,
        status: 'COMPLETED',
      });
      toast.success('Documento assinado e concluído!');
      await reload();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSigningDentist(false);
    }
  };

  const handleCancel = async () => {
    if (!doc) return;
    setCanceling(true);
    try {
      await generatedDocumentsRepository.update(doc.id, { status: 'CANCELED' });
      toast.success('Documento cancelado');
      navigate('/documentos');
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setCanceling(false);
    }
  };

  if (loading) {
    return (
      <div className="text-muted-foreground flex min-h-40 items-center justify-center text-sm">
        Carregando...
      </div>
    );
  }
  if (error || !doc) {
    return (
      <div className="text-destructive flex min-h-40 items-center justify-center text-sm">
        {error?.message ?? 'Documento não encontrado.'}
      </div>
    );
  }

  const canCancel = doc.status !== 'CANCELED' && doc.status !== 'COMPLETED';

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="truncate text-2xl font-semibold tracking-tight">{doc.title}</h1>
            <span
              className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_CLASS[doc.status]}`}
            >
              {STATUS_LABEL[doc.status]}
            </span>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        {/* Sidebar */}
        <div className="flex flex-col gap-4">
          {/* Info */}
          <Card>
            <CardHeader>
              <CardTitle>Informações</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2 text-sm">
              <Row label="Tipo" value={DOCUMENT_KIND_LABEL[doc.kind]} />
              <Row label="Paciente" value={patient?.full_name ?? '—'} />
              <Row label="Criado em" value={formatDatePtBR(doc.created_at)} />
              <Row label="Versão template" value={`v${doc.template_version}`} />
              {doc.patient_signed_at && (
                <Row
                  label="Paciente assinou"
                  value={formatDatePtBR(doc.patient_signed_at)}
                />
              )}
              {doc.dentist_signed_at && (
                <Row
                  label="Dentista assinou"
                  value={formatDatePtBR(doc.dentist_signed_at)}
                />
              )}
            </CardContent>
          </Card>

          {/* Ações de PDF */}
          <Card>
            <CardHeader>
              <CardTitle>PDF</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              <Button onClick={handleGeneratePdf} disabled={pdfLoading} className="w-full">
                {pdfLoading ? 'Gerando...' : 'Gerar PDF'}
              </Button>
              {previewUrl && (
                <Button variant="outline" onClick={handleDownload} className="w-full">
                  <Download className="mr-1.5 h-4 w-4" />
                  Baixar PDF
                </Button>
              )}
            </CardContent>
          </Card>

          {/* Fluxo de assinatura */}
          {doc.status === 'DRAFT' && (
            <Card>
              <CardHeader>
                <CardTitle>Solicitar assinaturas</CardTitle>
                <CardDescription>
                  Após revisar o documento, inicie o processo de assinatura.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-2">
                <Button
                  className="w-full"
                  onClick={handleSendToPatient}
                  disabled={sendingToPatient}
                >
                  <PenLine className="mr-1.5 h-4 w-4" />
                  {sendingToPatient ? 'Aguarde...' : 'Solicitar assinatura do paciente'}
                </Button>
              </CardContent>
            </Card>
          )}

          {doc.status === 'AWAITING_PATIENT_SIGNATURE' && (
            <Card>
              <CardHeader>
                <CardTitle>Assinatura do paciente</CardTitle>
                <CardDescription>
                  Peça ao paciente para assinar na área abaixo.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                <SignatureCanvas ref={patientCanvasRef} />
                <Button
                  className="w-full"
                  onClick={handlePatientSign}
                  disabled={signingPatient}
                >
                  <PenLine className="mr-1.5 h-4 w-4" />
                  {signingPatient ? 'Registrando...' : 'Confirmar assinatura do paciente'}
                </Button>
              </CardContent>
            </Card>
          )}

          {doc.status === 'AWAITING_DENTIST_SIGNATURE' && (
            <Card>
              <CardHeader>
                <CardTitle>Assinatura do dentista</CardTitle>
                <CardDescription>
                  Assine para concluir o documento.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                {doc.patient_signature && (
                  <div>
                    <p className="text-muted-foreground mb-1 text-xs">Assinatura do paciente</p>
                    <img
                      src={(doc.patient_signature as { dataUrl: string }).dataUrl}
                      alt="Assinatura do paciente"
                      className="h-16 rounded border bg-white p-1"
                    />
                  </div>
                )}
                <div>
                  <p className="text-muted-foreground mb-1 text-xs">Sua assinatura</p>
                  <SignatureCanvas ref={dentistCanvasRef} />
                </div>
                <Button
                  className="w-full"
                  onClick={handleDentistSign}
                  disabled={signingDentist}
                >
                  <CheckCircle className="mr-1.5 h-4 w-4" />
                  {signingDentist ? 'Assinando...' : 'Assinar e concluir'}
                </Button>
              </CardContent>
            </Card>
          )}

          {doc.status === 'COMPLETED' && (
            <Card className="border-green-200 bg-green-50">
              <CardContent className="pt-6">
                <div className="flex flex-col items-center gap-3 text-center">
                  <CheckCircle className="h-8 w-8 text-green-600" />
                  <div>
                    <p className="font-semibold text-green-800">Documento concluído</p>
                    <p className="text-xs text-green-700">
                      Ambas as assinaturas foram registradas.
                    </p>
                  </div>
                  {doc.patient_signature && (
                    <div className="w-full">
                      <p className="text-muted-foreground mb-1 text-xs">Assinatura do paciente</p>
                      <img
                        src={(doc.patient_signature as { dataUrl: string }).dataUrl}
                        alt="Assinatura do paciente"
                        className="h-12 rounded border bg-white p-1"
                      />
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {canCancel && (
            <Button
              variant="outline"
              className="text-destructive w-full"
              onClick={() => setCancelOpen(true)}
            >
              <XCircle className="mr-1.5 h-4 w-4" />
              Cancelar documento
            </Button>
          )}
        </div>

        {/* Conteúdo principal */}
        <div className="flex flex-col gap-4">
          {previewUrl ? (
            <div className="h-[70vh]">
              <iframe
                title="Visualização do PDF"
                src={previewUrl}
                className="h-full w-full rounded-md border bg-white"
              />
            </div>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>Conteúdo do documento</CardTitle>
                <CardDescription>Corpo interpolado — clique em "Gerar PDF" para visualizar</CardDescription>
              </CardHeader>
              <CardContent>
                <pre className="bg-muted/30 max-h-[65vh] overflow-auto rounded-md p-4 text-xs leading-relaxed whitespace-pre-wrap">
                  {doc.rendered_body}
                </pre>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={cancelOpen}
        title="Cancelar documento"
        description={`Cancelar "${doc.title}"? Esta ação não pode ser desfeita.`}
        confirmLabel="Cancelar documento"
        destructive
        loading={canceling}
        onConfirm={handleCancel}
        onCancel={() => setCancelOpen(false)}
      />
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-2">
      <span className="text-muted-foreground shrink-0">{label}</span>
      <span className="text-right font-medium">{value}</span>
    </div>
  );
}
