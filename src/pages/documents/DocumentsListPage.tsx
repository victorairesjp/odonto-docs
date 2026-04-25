import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import {
  ClipboardList,
  FileCheck2,
  FileText,
  FilePen,
  LayoutGrid,
  Plus,
  Receipt,
} from 'lucide-react';
import { useGeneratedDocuments } from '@/features/documents';
import { DOCUMENT_KIND_LABEL } from '@/features/templates';
import { usePatients } from '@/features/patients';
import { generatedDocumentsRepository } from '@/services/repositories';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { formatDatePtBR } from '@/utils/format';
import { cn } from '@/lib/utils';
import type { DocumentKind, DocumentStatus, GeneratedDocument } from '@/types';

const STATUS_LABEL: Record<DocumentStatus, string> = {
  DRAFT: 'Rascunho',
  AWAITING_PATIENT_SIGNATURE: 'Ag. paciente',
  AWAITING_DENTIST_SIGNATURE: 'Ag. dentista',
  COMPLETED: 'Concluído',
  CANCELED: 'Cancelado',
};

const STATUS_CLASS: Record<DocumentStatus, string> = {
  DRAFT: 'bg-muted text-muted-foreground',
  AWAITING_PATIENT_SIGNATURE: 'bg-amber-100 text-amber-800',
  AWAITING_DENTIST_SIGNATURE: 'bg-sky-100 text-sky-800',
  COMPLETED: 'bg-emerald-100 text-emerald-800',
  CANCELED: 'bg-red-100 text-red-700',
};

type KindFilter = DocumentKind | '';

const KIND_TABS: { value: KindFilter; label: string; icon: React.ElementType }[] = [
  { value: '', label: 'Todos', icon: LayoutGrid },
  { value: 'PRONTUARIO', label: 'Prontuário', icon: ClipboardList },
  { value: 'RECIBO', label: 'Recibo', icon: Receipt },
  { value: 'TCLE', label: 'TCLE', icon: FileCheck2 },
  { value: 'CONTRATO_SERVICO', label: 'Contrato', icon: FilePen },
];

export function DocumentsListPage() {
  const { docs, loading, error, refresh } = useGeneratedDocuments();
  const { patients } = usePatients();
  const [kindFilter, setKindFilter] = useState<KindFilter>('');
  const [target, setTarget] = useState<GeneratedDocument | null>(null);
  const [canceling, setCanceling] = useState(false);

  const patientMap = useMemo(
    () => new Map(patients.map((p) => [p.id, p.full_name])),
    [patients],
  );

  const filtered = useMemo(
    () => (kindFilter ? docs.filter((d) => d.kind === kindFilter) : docs),
    [docs, kindFilter],
  );

  const countFor = (kind: KindFilter) =>
    kind === '' ? docs.length : docs.filter((d) => d.kind === kind).length;

  const handleCancel = async () => {
    if (!target) return;
    setCanceling(true);
    try {
      await generatedDocumentsRepository.update(target.id, { status: 'CANCELED' });
      toast.success('Documento cancelado');
      setTarget(null);
      await refresh();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setCanceling(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      {/* Page header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Documentos</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {loading ? 'Carregando...' : `${docs.length} gerados`}
          </p>
        </div>
        <Link
          to="/documentos/novo"
          className="inline-flex h-10 items-center gap-2 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground shadow-sm transition-opacity hover:opacity-85"
        >
          <Plus className="h-4 w-4" />
          Novo documento
        </Link>
      </div>

      {/* Pill tabs */}
      <div className="flex flex-wrap gap-2">
        {KIND_TABS.map(({ value, label, icon: Icon }) => {
          const isActive = kindFilter === value;
          const count = countFor(value);
          return (
            <button
              key={value}
              onClick={() => setKindFilter(value)}
              className={cn(
                'flex items-center gap-2.5 rounded-full px-4 py-2.5 text-sm font-medium transition-all',
                isActive
                  ? 'bg-card text-foreground shadow-sm'
                  : 'text-muted-foreground hover:bg-card/70 hover:text-foreground',
              )}
            >
              <span
                className={cn(
                  'flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-colors',
                  isActive
                    ? 'bg-violet-200 text-violet-700'
                    : 'bg-muted text-muted-foreground',
                )}
              >
                <Icon className="h-3.5 w-3.5" />
              </span>
              {label}
              <span
                className={cn(
                  'flex h-5 min-w-[1.25rem] items-center justify-center rounded-full px-1 text-xs font-semibold',
                  isActive
                    ? 'bg-foreground text-background'
                    : 'bg-muted text-muted-foreground',
                )}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Error */}
      {error && <p className="text-sm text-destructive">{error.message}</p>}

      {/* Empty */}
      {!error && !loading && filtered.length === 0 && (
        <div className="flex flex-col items-center gap-3 rounded-2xl bg-card px-6 py-16 text-center shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
            <FileText className="h-5 w-5 text-muted-foreground opacity-50" />
          </div>
          <div>
            <p className="text-sm font-medium">Nenhum documento encontrado</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {kindFilter
                ? `Não há documentos do tipo "${DOCUMENT_KIND_LABEL[kindFilter as DocumentKind]}".`
                : 'Crie o primeiro documento clicando em "Novo documento".'}
            </p>
          </div>
        </div>
      )}

      {/* Cards */}
      <div className="flex flex-col gap-3">
        {filtered.map((d) => (
          <div
            key={d.id}
            className="flex items-center justify-between gap-4 rounded-2xl bg-card px-5 py-4 shadow-sm transition-shadow hover:shadow-md"
          >
            {/* Icon + title + patient */}
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-muted">
                <FileText className="h-4 w-4 text-muted-foreground" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{d.title}</p>
                <p className="text-xs text-muted-foreground">
                  {patientMap.get(d.patient_id) ?? '—'} · {DOCUMENT_KIND_LABEL[d.kind]} · {formatDatePtBR(d.created_at)}
                </p>
              </div>
            </div>

            {/* Status + actions */}
            <div className="flex shrink-0 items-center gap-2">
              <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_CLASS[d.status]}`}>
                {STATUS_LABEL[d.status]}
              </span>
              <Link
                to={`/documentos/${d.id}`}
                className="rounded-full px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                Ver
              </Link>
              {d.status !== 'CANCELED' && d.status !== 'COMPLETED' && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 text-xs text-destructive hover:bg-red-50 hover:text-destructive"
                  onClick={() => setTarget(d)}
                >
                  Cancelar
                </Button>
              )}
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog
        open={target !== null}
        title="Cancelar documento"
        description={
          target ? `Cancelar "${target.title}"? O documento não poderá mais ser editado.` : ''
        }
        confirmLabel="Cancelar documento"
        destructive
        loading={canceling}
        onConfirm={handleCancel}
        onCancel={() => setTarget(null)}
      />
    </div>
  );
}
