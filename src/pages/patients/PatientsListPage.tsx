import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { ClipboardList, Pencil, Plus, Search, Trash2, UserRound } from 'lucide-react';
import { usePatients } from '@/features/patients';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import type { Patient } from '@/types';

export function PatientsListPage() {
  const { patients, loading, error, remove } = usePatients();
  const [query, setQuery] = useState('');
  const [target, setTarget] = useState<Patient | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return patients;
    return patients.filter((p) =>
      [p.full_name, p.cpf].filter(Boolean).some((v) => String(v).toLowerCase().includes(q)),
    );
  }, [patients, query]);

  const handleConfirmDelete = async () => {
    if (!target) return;
    setDeleting(true);
    try {
      await remove(target.id);
      toast.success('Paciente removido');
      setTarget(null);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Pacientes</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {loading ? 'Carregando...' : `${patients.length} cadastrados`}
          </p>
        </div>
        <Link
          to="/pacientes/novo"
          className="inline-flex h-10 items-center gap-2 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground shadow-sm transition-opacity hover:opacity-85"
        >
          <Plus className="h-4 w-4" />
          Novo paciente
        </Link>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Buscar por nome ou CPF..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="rounded-full pl-10"
        />
      </div>

      {/* Error */}
      {error && (
        <p className="text-sm text-destructive">{error.message}</p>
      )}

      {/* Empty */}
      {!error && !loading && filtered.length === 0 && (
        <div className="flex flex-col items-center gap-3 rounded-2xl bg-card px-6 py-16 text-center shadow-sm">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-muted">
            <UserRound className="h-6 w-6 text-muted-foreground opacity-50" />
          </div>
          <div>
            <p className="text-sm font-medium text-foreground">Nenhum paciente encontrado</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {query
                ? 'Tente buscar por outro nome ou CPF.'
                : 'Cadastre o primeiro paciente clicando em "Novo paciente".'}
            </p>
          </div>
        </div>
      )}

      {/* Cards */}
      <div className="flex flex-col gap-3">
        {filtered.map((p) => (
          <div
            key={p.id}
            className="flex items-center justify-between gap-4 rounded-2xl bg-card px-5 py-4 shadow-sm transition-shadow hover:shadow-md"
          >
            {/* Avatar + info */}
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-foreground/10 text-xs font-bold text-foreground">
                {p.full_name
                  .split(' ')
                  .filter(Boolean)
                  .slice(0, 2)
                  .map((n) => n[0])
                  .join('')
                  .toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{p.full_name}</p>
                {p.cpf && (
                  <p className="text-xs text-muted-foreground">{p.cpf}</p>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="flex shrink-0 items-center gap-1">
              <Link
                to={`/pacientes/${p.id}/prontuario`}
                className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border px-3 text-xs font-medium text-muted-foreground transition-colors hover:border-foreground/30 hover:bg-muted hover:text-foreground"
              >
                <ClipboardList className="h-3.5 w-3.5" />
                Prontuário
              </Link>
              <Link
                to={`/pacientes/${p.id}`}
                className="flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                title="Editar"
              >
                <Pencil className="h-3.5 w-3.5" />
              </Link>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-muted-foreground hover:bg-red-50 hover:text-destructive"
                title="Excluir"
                onClick={() => setTarget(p)}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog
        open={target !== null}
        title="Excluir paciente"
        description={
          target ? `Excluir ${target.full_name}? Esta ação não pode ser desfeita.` : ''
        }
        confirmLabel="Excluir"
        destructive
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setTarget(null)}
      />
    </div>
  );
}
