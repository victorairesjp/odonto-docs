import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { Copy, FileText, Pencil, Plus, Trash2 } from 'lucide-react';
import {
  DOCUMENT_KIND_LABEL,
  useTemplates,
} from '@/features/templates';
import { templatesRepository } from '@/services/repositories';
import { useAuth } from '@/features/auth';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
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
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Templates</h1>
          <p className="text-muted-foreground text-sm">
            {loading ? 'Carregando...' : `${templates.length} disponíveis`}
          </p>
        </div>
        <Link
          to="/templates/novo"
          className="bg-primary text-primary-foreground inline-flex h-10 items-center gap-2 rounded-md px-4 text-sm font-medium hover:opacity-90"
        >
          <Plus className="h-4 w-4" />
          Novo template
        </Link>
      </div>

      {error && <p className="text-destructive text-sm">{error.message}</p>}

      {!loading && templates.length === 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Nenhum template ainda</CardTitle>
            <CardDescription>
              Crie seu primeiro template base para começar a gerar documentos.
            </CardDescription>
          </CardHeader>
        </Card>
      )}

      {[...grouped.entries()].map(([kind, items]) => (
        <section key={kind} className="flex flex-col gap-3">
          <h2 className="text-muted-foreground text-sm font-semibold uppercase tracking-wide">
            {DOCUMENT_KIND_LABEL[kind as keyof typeof DOCUMENT_KIND_LABEL]}
          </h2>
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {items.map((t) => {
              const isGlobal = t.dentist_id === null;
              const isOwn = t.dentist_id === user?.id;
              return (
                <Card key={t.id} className="flex flex-col">
                  <CardHeader>
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <CardTitle className="flex items-center gap-2">
                          <FileText className="text-muted-foreground h-4 w-4 shrink-0" />
                          <span className="truncate">{t.title}</span>
                        </CardTitle>
                        {t.description && (
                          <CardDescription className="mt-1 line-clamp-2">
                            {t.description}
                          </CardDescription>
                        )}
                      </div>
                      <span
                        className={
                          isGlobal
                            ? 'bg-muted text-muted-foreground rounded-full px-2 py-0.5 text-xs'
                            : 'bg-primary/10 text-primary rounded-full px-2 py-0.5 text-xs'
                        }
                      >
                        {isGlobal ? 'Global' : 'Meu'}
                      </span>
                    </div>
                  </CardHeader>
                  <CardContent className="mt-auto flex items-center justify-between gap-2 pt-0">
                    <span className="text-muted-foreground text-xs">
                      v{t.version} · {t.variables.length} variáveis
                    </span>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        title="Duplicar"
                        onClick={() => handleClone(t)}
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                      {isOwn && (
                        <>
                          <Link
                            to={`/templates/${t.id}`}
                            title="Editar"
                            className="hover:bg-accent hover:text-accent-foreground inline-flex h-10 w-10 items-center justify-center rounded-md"
                          >
                            <Pencil className="h-4 w-4" />
                          </Link>
                          <Button
                            variant="ghost"
                            size="icon"
                            title="Arquivar"
                            onClick={() => setTarget(t)}
                          >
                            <Trash2 className="text-destructive h-4 w-4" />
                          </Button>
                        </>
                      )}
                    </div>
                  </CardContent>
                </Card>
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
