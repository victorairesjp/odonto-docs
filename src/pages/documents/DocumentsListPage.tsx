import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { FileText, Plus } from 'lucide-react';
import { useGeneratedDocuments } from '@/features/documents';
import { DOCUMENT_KIND_LABEL, DOCUMENT_KINDS } from '@/features/templates';
import { usePatients } from '@/features/patients';
import { generatedDocumentsRepository } from '@/services/repositories';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { formatDatePtBR } from '@/utils/format';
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
  AWAITING_PATIENT_SIGNATURE: 'bg-yellow-100 text-yellow-800',
  AWAITING_DENTIST_SIGNATURE: 'bg-blue-100 text-blue-800',
  COMPLETED: 'bg-green-100 text-green-800',
  CANCELED: 'bg-red-100 text-red-600',
};

export function DocumentsListPage() {
  const { docs, loading, error, refresh } = useGeneratedDocuments();
  const { patients } = usePatients();
  const [kindFilter, setKindFilter] = useState<DocumentKind | ''>('');
  const [statusFilter, setStatusFilter] = useState<DocumentStatus | ''>('');
  const [target, setTarget] = useState<GeneratedDocument | null>(null);
  const [canceling, setCanceling] = useState(false);

  const patientMap = useMemo(
    () => new Map(patients.map((p) => [p.id, p.full_name])),
    [patients],
  );

  const filtered = useMemo(() => {
    return docs.filter((d) => {
      if (kindFilter && d.kind !== kindFilter) return false;
      if (statusFilter && d.status !== statusFilter) return false;
      return true;
    });
  }, [docs, kindFilter, statusFilter]);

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
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Documentos</h1>
          <p className="text-muted-foreground text-sm">
            {loading ? 'Carregando...' : `${docs.length} gerados`}
          </p>
        </div>
        <Link
          to="/documentos/novo"
          className="bg-primary text-primary-foreground inline-flex h-10 items-center gap-2 rounded-md px-4 text-sm font-medium hover:opacity-90"
        >
          <Plus className="h-4 w-4" />
          Novo documento
        </Link>
      </div>

      <div className="flex flex-wrap gap-3">
        <Select
          value={kindFilter}
          onChange={(e) => setKindFilter(e.target.value as DocumentKind | '')}
          className="w-52"
        >
          <option value="">Todos os tipos</option>
          {DOCUMENT_KINDS.map((k) => (
            <option key={k} value={k}>
              {DOCUMENT_KIND_LABEL[k]}
            </option>
          ))}
        </Select>
        <Select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as DocumentStatus | '')}
          className="w-52"
        >
          <option value="">Todos os status</option>
          {(Object.keys(STATUS_LABEL) as DocumentStatus[]).map((s) => (
            <option key={s} value={s}>
              {STATUS_LABEL[s]}
            </option>
          ))}
        </Select>
      </div>

      <div className="bg-card overflow-hidden rounded-lg border shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-muted-foreground text-xs uppercase">
            <tr>
              <th className="px-4 py-3 text-left font-medium">Título</th>
              <th className="px-4 py-3 text-left font-medium">Paciente</th>
              <th className="px-4 py-3 text-left font-medium">Tipo</th>
              <th className="px-4 py-3 text-left font-medium">Status</th>
              <th className="px-4 py-3 text-left font-medium">Criado em</th>
              <th className="px-4 py-3 text-right font-medium">Ações</th>
            </tr>
          </thead>
          <tbody>
            {error && (
              <tr>
                <td colSpan={6} className="text-destructive px-4 py-6 text-center">
                  {error.message}
                </td>
              </tr>
            )}
            {!error && !loading && filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="text-muted-foreground px-4 py-10 text-center">
                  Nenhum documento encontrado.
                </td>
              </tr>
            )}
            {filtered.map((d) => (
              <tr key={d.id} className="hover:bg-muted/40 border-t transition-colors">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2 font-medium">
                    <FileText className="text-muted-foreground h-4 w-4 shrink-0" />
                    {d.title}
                  </div>
                </td>
                <td className="text-muted-foreground px-4 py-3">
                  {patientMap.get(d.patient_id) ?? '—'}
                </td>
                <td className="px-4 py-3">
                  {DOCUMENT_KIND_LABEL[d.kind]}
                </td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_CLASS[d.status]}`}>
                    {STATUS_LABEL[d.status]}
                  </span>
                </td>
                <td className="text-muted-foreground px-4 py-3">
                  {formatDatePtBR(d.created_at)}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-2">
                    <Link
                      to={`/documentos/${d.id}`}
                      className="text-primary text-xs underline-offset-4 hover:underline"
                    >
                      Ver
                    </Link>
                    {d.status !== 'CANCELED' && d.status !== 'COMPLETED' && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive h-7 text-xs"
                        onClick={() => setTarget(d)}
                      >
                        Cancelar
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ConfirmDialog
        open={target !== null}
        title="Cancelar documento"
        description={target ? `Cancelar "${target.title}"? O documento não poderá mais ser editado.` : ''}
        confirmLabel="Cancelar documento"
        destructive
        loading={canceling}
        onConfirm={handleCancel}
        onCancel={() => setTarget(null)}
      />
    </div>
  );
}
