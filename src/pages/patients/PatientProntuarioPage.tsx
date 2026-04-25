import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ChevronDown, ChevronUp, ClipboardPlus, ExternalLink, FilePlus } from 'lucide-react';
import { useAuth } from '@/features/auth';
import { usePatient } from '@/features/patients';
import { EvolucaoTimeline, NovaEvolucaoForm, useEvolucoes } from '@/features/evolucoes';
import { useGeneratedDocuments } from '@/features/documents';
import { Button } from '@/components/ui/button';
import { formatDatePtBR } from '@/utils/format';
import type { EvolucaoProntuario } from '@/types';

const STATUS_LABEL: Record<string, string> = {
  DRAFT: 'Rascunho',
  AWAITING_PATIENT_SIGNATURE: 'Ag. assinatura paciente',
  AWAITING_DENTIST_SIGNATURE: 'Ag. assinatura dentista',
  COMPLETED: 'Concluído',
  CANCELED: 'Cancelado',
};

const STATUS_CLASS: Record<string, string> = {
  DRAFT: 'bg-muted text-muted-foreground',
  AWAITING_PATIENT_SIGNATURE: 'bg-yellow-100 text-yellow-800',
  AWAITING_DENTIST_SIGNATURE: 'bg-blue-100 text-blue-800',
  COMPLETED: 'bg-green-100 text-green-800',
  CANCELED: 'bg-red-100 text-red-600',
};

// Índice do preset "Retorno / consulta de rotina" em EVOLUCAO_PRESETS
const PRESET_RETORNO = 3;

export function PatientProntuarioPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const { patient, loading: patLoading, error: patError } = usePatient(id);
  const { docs: prontuarios, loading: pronLoading } = useGeneratedDocuments({
    patientId: id,
    kind: 'PRONTUARIO',
  });
  const { evolucoes, loading: evLoading, refresh } = useEvolucoes(id);

  const [consultaOpen, setConsultaOpen] = useState(false);

  const loading = patLoading || pronLoading;
  const temProntuario = !pronLoading && prontuarios.length > 0;

  const handleEvolucaoSaved = (_ev: EvolucaoProntuario) => {
    setConsultaOpen(false);
    void refresh();
  };

  const handleNovoProntuario = () => {
    if (!id) return;
    navigate(`/pacientes/${id}/prontuario/novo`);
  };

  if (loading) {
    return (
      <div className="text-muted-foreground mx-auto max-w-3xl py-10 text-center text-sm">
        Carregando...
      </div>
    );
  }

  if (patError || !patient) {
    return (
      <div className="text-destructive mx-auto max-w-3xl py-10 text-center text-sm">
        {patError?.message ?? 'Paciente não encontrado.'}
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{patient.full_name}</h1>
          <p className="text-muted-foreground text-sm">
            {[
              patient.cpf,
              patient.birth_date
                ? new Date(patient.birth_date).toLocaleDateString('pt-BR', { timeZone: 'UTC' })
                : null,
            ]
              .filter(Boolean)
              .join(' · ')}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => navigate(`/pacientes/${id}`)}>
          Editar dados
        </Button>
      </div>

      {/* ── SEM PRONTUÁRIO ── */}
      {!temProntuario && (
        <div className="flex flex-col items-center gap-4 rounded-2xl bg-card px-6 py-14 text-center shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
            <FilePlus className="h-5 w-5 text-muted-foreground opacity-60" />
          </div>
          <div>
            <p className="text-sm font-semibold">Nenhum prontuário registrado</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Preencha o formulário de anamnese para criar o prontuário oficial com PDF e assinatura.
            </p>
          </div>
          <Button onClick={handleNovoProntuario}>
            <FilePlus className="h-4 w-4" />
            Criar prontuário
          </Button>
        </div>
      )}

      {/* ── COM PRONTUÁRIO ── */}
      {temProntuario && (
        <>
          {/* Lista de prontuários */}
          <section className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold">Prontuário</h2>
              <Button variant="ghost" size="sm" onClick={handleNovoProntuario}>
                <FilePlus className="mr-1.5 h-3.5 w-3.5" />
                Novo
              </Button>
            </div>
            {prontuarios.map((doc) => (
              <div
                key={doc.id}
                className="flex items-center justify-between gap-4 rounded-2xl bg-card px-5 py-4 shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{doc.title}</p>
                  <p className="text-xs text-muted-foreground">{formatDatePtBR(doc.created_at)}</p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_CLASS[doc.status] ?? 'bg-muted text-muted-foreground'}`}
                  >
                    {STATUS_LABEL[doc.status] ?? doc.status}
                  </span>
                  <Link
                    to={`/documentos/${doc.id}`}
                    className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  >
                    Ver
                    <ExternalLink className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            ))}
          </section>

          {/* Consultas clínicas */}
          <section className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold">
                Consultas clínicas
                <span className="text-muted-foreground ml-2 text-sm font-normal">
                  {evolucoes.length} registro{evolucoes.length !== 1 ? 's' : ''}
                </span>
              </h2>
              <Button
                variant={consultaOpen ? 'outline' : 'default'}
                size="sm"
                onClick={() => setConsultaOpen((v) => !v)}
              >
                <ClipboardPlus className="mr-1.5 h-4 w-4" />
                Registrar consulta
                {consultaOpen ? (
                  <ChevronUp className="ml-1.5 h-3.5 w-3.5" />
                ) : (
                  <ChevronDown className="ml-1.5 h-3.5 w-3.5" />
                )}
              </Button>
            </div>

            {consultaOpen && user && (
              <div className="rounded-2xl bg-card p-5 shadow-sm">
                <p className="mb-4 text-sm font-semibold">Nova consulta</p>
                <NovaEvolucaoForm
                  pacienteId={patient.id}
                  dentistaId={user.id}
                  defaultPresetIndex={PRESET_RETORNO}
                  onSave={handleEvolucaoSaved}
                />
              </div>
            )}

            <EvolucaoTimeline
              evolucoes={evolucoes}
              loading={evLoading}
              onFinalized={() => void refresh()}
            />
          </section>
        </>
      )}
    </div>
  );
}
