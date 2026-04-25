import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { ArrowLeft } from 'lucide-react';
import { useAuth, useDentistProfile } from '@/features/auth';
import { usePatients, usePatient } from '@/features/patients';
import {
  DOCUMENT_KIND_LABEL,
  DOCUMENT_KINDS,
  PRONTUARIO_SECTIONS,
  useTemplates,
} from '@/features/templates';
import { DocumentGenerator } from '@/features/documents';
import { generatedDocumentsRepository } from '@/services/repositories';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { Field } from '@/components/ui/field';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import type { DocumentKind, GeneratedDocument } from '@/types';

export function DocumentCreatePage() {
  const { user } = useAuth();
  const { dentist } = useDentistProfile();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();

  const [kind, setKind] = useState<DocumentKind>(
    (params.get('kind') as DocumentKind | null) ?? 'PRONTUARIO',
  );
  const [patientId, setPatientId] = useState(params.get('paciente') ?? '');
  const [templateId, setTemplateId] = useState(params.get('template') ?? '');
  const [saving, setSaving] = useState(false);

  const { patients, loading: patientsLoading } = usePatients();
  const { templates, loading: templatesLoading } = useTemplates(kind);
  const { patient } = usePatient(patientId || undefined);

  // Quando mudar o kind, resetar template escolhido.
  useEffect(() => {
    setTemplateId('');
  }, [kind]);

  // Auto-seleciona o primeiro template disponível quando só há um (ou quando vindo de deep-link).
  useEffect(() => {
    if (!templatesLoading && templates.length > 0 && !templateId) {
      setTemplateId(templates[0].id);
    }
  }, [templates, templatesLoading, templateId]);

  // Propaga seleção na URL (útil p/ deep-link e reload).
  useEffect(() => {
    const next = new URLSearchParams(params);
    next.set('kind', kind);
    if (patientId) next.set('paciente', patientId);
    else next.delete('paciente');
    if (templateId) next.set('template', templateId);
    else next.delete('template');
    setParams(next, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind, patientId, templateId]);

  const template = useMemo(
    () => templates.find((t) => t.id === templateId) ?? null,
    [templates, templateId],
  );

  const canGenerate = Boolean(user && patient && template);

  const handleSave = async ({
    renderedBody,
    dataSnapshot,
  }: {
    renderedBody: string;
    dataSnapshot: Record<string, string>;
    pdfBlob: Blob;
  }) => {
    if (!canGenerate || !user || !patient || !template) return;
    setSaving(true);
    try {
      // NOTA: upload do PDF para Storage será implementado junto com o
      // fluxo de assinatura (bucket privado + path por documento).
      const payload = {
        dentist_id: user.id,
        patient_id: patient.id,
        template_id: template.id,
        template_version: template.version,
        kind: template.kind,
        title: `${template.title} — ${patient.full_name}`,
        rendered_body: renderedBody,
        data_snapshot: dataSnapshot,
        pdf_storage_path: null,
        pdf_hash_sha256: null,
        status: 'DRAFT',
        patient_signature: null,
        patient_signed_at: null,
        dentist_signature: null,
        dentist_signed_at: null,
        signed_pdf_storage_path: null,
      } as Omit<GeneratedDocument, 'id' | 'created_at' | 'updated_at'>;
      const created = await generatedDocumentsRepository.create(payload);
      toast.success('Prontuário salvo como rascunho');
      const origem = params.get('origem');
      navigate(origem ?? `/documentos/${created.id}`);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            {kind === 'PRONTUARIO' && patient ? `Prontuário — ${patient.full_name}` : 'Novo documento'}
          </h1>
          <p className="text-muted-foreground text-sm">
            Preencha os dados e salve para gerar o PDF.
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Parâmetros</CardTitle>
          <CardDescription>Tipo, paciente e template base</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-3">
          <Field label="Tipo" htmlFor="kind" required>
            <Select
              id="kind"
              value={kind}
              onChange={(e) => setKind(e.target.value as DocumentKind)}
            >
              {DOCUMENT_KINDS.map((k) => (
                <option key={k} value={k}>
                  {DOCUMENT_KIND_LABEL[k]}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Paciente" htmlFor="patient" required>
            <Select
              id="patient"
              value={patientId}
              onChange={(e) => setPatientId(e.target.value)}
              disabled={patientsLoading}
            >
              <option value="">
                {patientsLoading ? 'Carregando...' : 'Selecione…'}
              </option>
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.full_name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Template" htmlFor="template" required>
            <Select
              id="template"
              value={templateId}
              onChange={(e) => setTemplateId(e.target.value)}
              disabled={templatesLoading}
            >
              <option value="">
                {templatesLoading
                  ? 'Carregando...'
                  : templates.length === 0
                    ? 'Nenhum template para este tipo'
                    : 'Selecione…'}
              </option>
              {templates.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title}
                  {t.dentist_id === null ? ' (global)' : ''}
                </option>
              ))}
            </Select>
          </Field>
        </CardContent>
      </Card>

      {canGenerate && template && patient ? (
        <DocumentGenerator
          template={template}
          patient={patient}
          dentist={dentist}
          submitting={saving}
          sections={template.kind === 'PRONTUARIO' ? PRONTUARIO_SECTIONS : undefined}
          onSave={handleSave}
        />
      ) : (
        <Card>
          <CardContent className="text-muted-foreground py-10 text-center text-sm">
            Selecione paciente e template para começar.
          </CardContent>
        </Card>
      )}
    </div>
  );
}
