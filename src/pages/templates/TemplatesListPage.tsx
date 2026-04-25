import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { Copy, FileText, LayoutTemplate, Pencil, Plus, Trash2 } from 'lucide-react';
import { DOCUMENT_KIND_LABEL, useTemplates } from '@/features/templates';
import { templatesRepository } from '@/services/repositories';
import { useAuth } from '@/features/auth';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import type { DocumentTemplate } from '@/types';

export function TemplatesListPage() {
  const { user } = useAuth();
  const { templates, loading, error, remove, refresh } = useTemplates();
  const [target, setTarget] = useState<DocumentTemplate | null>(null);
  const [deleting, setDeleting] = useState(false);

  const grouped = useMemo(() => {
    const map = new Map<string, DocumentTemplate[]>();
    for (const t of templates) {
      const list = map.get(t.kind) ?? [];
      list.push(t);
      map.set(t.kind, list);
    }
    return map;
  }, [templates]);

  const handleClone = async (t: DocumentTemplate) => {
    if (!user) return;
    try {
      await templatesRepository.clone(t.id, user.id);
      toast.success('Template duplicado');
      await refresh();
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  const handleDelete = async () => {
    if (!target) return;
    setDeleting(true);
    try {
      await remove(target.id);
      toast.success('Template arquivado');
      setTarget(null);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Templates</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {loading ? 'Carregando...' : `${templates.length} disponíveis`}
          </p>
        </div>
        <Link
          to="/templates/novo"
          className="inline-flex h-10 items-center gap-2 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground shadow-sm transition-opacity hover:opacity-85"
        >
          <Plus className="h-4 w-4" />
          Novo template
        </Link>
      </div>

      {error && <p className="text-sm text-destructive">{error.message}</p>}

      {/* Empty state */}
      {!loading && templates.length === 0 && (
        <div className="flex flex-col items-center gap-4 rounded-2xl bg-card px-6 py-16 text-center shadow-sm">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-muted">
            <LayoutTemplate className="h-6 w-6 text-muted-foreground opacity-50" />
          </div>
          <div>
            <p className="text-sm font-medium">Nenhum template ainda</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Crie seu primeiro template para começar a gerar documentos.
            </p>
          </div>
          <Link
            to="/templates/novo"
            className="inline-flex h-9 items-center gap-2 rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground shadow-sm transition-opacity hover:opacity-85"
          >
            <Plus className="h-4 w-4" />
            Criar template
          </Link>
        </div>
      )}

      {/* Groups */}
      {[...grouped.entries()].map(([kind, items]) => (
        <section key={kind} className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold text-muted-foreground">
            {DOCUMENT_KIND_LABEL[kind as keyof typeof DOCUMENT_KIND_LABEL]}
          </h2>
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {items.map((t) => {
              const isGlobal = t.dentist_id === null;
              const isOwn = t.dentist_id === user?.id;
              return (
                <div
                  key={t.id}
                  className="flex flex-col gap-4 rounded-2xl bg-card p-5 shadow-sm transition-shadow hover:shadow-md"
                >
                  {/* Top */}
                  <div className="flex items-start justify-between gap-3">
                    {/* Icon + title */}
                    <div className="flex min-w-0 items-start gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-muted">
                        <FileText className="h-4 w-4 text-muted-foreground" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold leading-snug">{t.title}</p>
                        {t.description && (
                          <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
                            {t.description}
                          </p>
                        )}
                      </div>
                    </div>
                    {/* Badge */}
                    <span
                      className={
                        isGlobal
                          ? 'shrink-0 rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground'
                          : 'shrink-0 rounded-full bg-foreground/8 px-2.5 py-0.5 text-xs font-medium text-foreground'
                      }
                    >
                      {isGlobal ? 'Global' : 'Meu'}
                    </span>
                  </div>

                  {/* Footer */}
                  <div className="flex items-center justify-between border-t border-border/50 pt-3">
                    <span className="text-xs text-muted-foreground">
                      v{t.version} · {t.variables.length} variáveis
                    </span>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground hover:text-foreground"
                        title="Duplicar"
                        onClick={() => handleClone(t)}
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </Button>
                      {isOwn && (
                        <>
                          <Link
                            to={`/templates/${t.id}`}
                            title="Editar"
                            className="flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Link>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:bg-red-50 hover:text-destructive"
                            title="Arquivar"
                            onClick={() => setTarget(t)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ))}

      <ConfirmDialog
        open={target !== null}
        title="Arquivar template"
        description={
          target
            ? `Arquivar "${target.title}"? Documentos já gerados continuam preservados.`
            : ''
        }
        confirmLabel="Arquivar"
        destructive
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setTarget(null)}
      />
    </div>
  );
}
