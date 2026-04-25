import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { ClipboardList, Pencil, Plus, Search, Trash2 } from 'lucide-react';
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
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Pacientes</h1>
          <p className="text-muted-foreground text-sm">
            {loading ? 'Carregando...' : `${patients.length} cadastrados`}
          </p>
        </div>
        <Link
          to="/pacientes/novo"
          className="bg-primary text-primary-foreground inline-flex h-10 items-center gap-2 rounded-md px-4 text-sm font-medium hover:opacity-90"
        >
          <Plus className="h-4 w-4" />
          Novo paciente
        </Link>
      </div>

      <div className="relative max-w-md">
        <Search className="text-muted-foreground absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" />
        <Input
          placeholder="Buscar por nome ou CPF..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="pl-9"
        />
      </div>

      <div className="bg-card overflow-hidden rounded-lg border shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-muted-foreground text-xs uppercase">
            <tr>
              <th className="px-4 py-3 text-left font-medium">Nome</th>
              <th className="px-4 py-3 text-left font-medium">CPF</th>
              <th className="px-4 py-3 text-right font-medium">Ações</th>
            </tr>
          </thead>
          <tbody>
            {error && (
              <tr>
                <td colSpan={3} className="text-destructive px-4 py-6 text-center">
                  {error.message}
                </td>
              </tr>
            )}
            {!error && !loading && filtered.length === 0 && (
              <tr>
                <td colSpan={3} className="text-muted-foreground px-4 py-10 text-center">
                  Nenhum paciente encontrado.
                </td>
              </tr>
            )}
            {filtered.map((p) => (
              <tr key={p.id} className="hover:bg-muted/40 border-t transition-colors">
                <td className="px-4 py-3 font-medium">{p.full_name}</td>
                <td className="text-muted-foreground px-4 py-3">{p.cpf ?? '—'}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1">
                    <Link
                      to={`/pacientes/${p.id}/prontuario`}
                      title="Prontuário"
                      className="hover:bg-accent hover:text-accent-foreground inline-flex h-9 items-center gap-1.5 rounded-md px-3 text-xs font-medium transition-colors"
                    >
                      <ClipboardList className="h-4 w-4" />
                      Prontuário
                    </Link>
                    <Link
                      to={`/pacientes/${p.id}`}
                      title="Editar"
                      className="hover:bg-accent hover:text-accent-foreground inline-flex h-9 w-9 items-center justify-center rounded-md transition-colors"
                    >
                      <Pencil className="h-4 w-4" />
                    </Link>
                    <Button
                      variant="ghost"
                      size="icon"
                      title="Excluir"
                      className="h-9 w-9"
                      onClick={() => setTarget(p)}
                    >
                      <Trash2 className="text-destructive h-4 w-4" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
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
