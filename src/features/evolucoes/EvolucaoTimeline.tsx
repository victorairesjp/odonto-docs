import { useState } from 'react';
import { toast } from 'sonner';
import { CheckCircle2, Clock, Lock } from 'lucide-react';
import { evolucoesRepository } from '@/services/repositories';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import type { EvolucaoProntuario } from '@/types';

interface EvolucaoTimelineProps {
  evolucoes: EvolucaoProntuario[];
  loading: boolean;
  onFinalized: (ev: EvolucaoProntuario) => void;
}

function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function EvolucaoTimeline({ evolucoes, loading, onFinalized }: EvolucaoTimelineProps) {
  const [confirmTarget, setConfirmTarget] = useState<EvolucaoProntuario | null>(null);
  const [finalizing, setFinalizing] = useState(false);

  const handleFinalize = async () => {
    if (!confirmTarget) return;
    setFinalizing(true);
    try {
      const updated = await evolucoesRepository.finalize(
        confirmTarget.id,
        confirmTarget.conteudo_clinico,
      );
      toast.success('Evolução finalizada e registrada com hash de integridade.');
      setConfirmTarget(null);
      onFinalized(updated);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setFinalizing(false);
    }
  };

  if (loading) {
    return (
      <p className="py-8 text-center text-sm text-muted-foreground">Carregando evoluções...</p>
    );
  }

  if (evolucoes.length === 0) {
    return (
      <div className="rounded-2xl bg-card px-5 py-10 text-center shadow-sm">
        <p className="text-sm text-muted-foreground">Nenhuma evolução registrada.</p>
      </div>
    );
  }

  return (
    <>
      <div className="flex flex-col gap-3">
        {evolucoes.map((ev) => {
          const isRascunho = ev.status === 'rascunho';
          return (
            <div
              key={ev.id}
              className="rounded-2xl bg-card p-5 shadow-sm"
            >
              {/* Header row */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  {/* Status dot */}
                  <div
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                      isRascunho ? 'bg-amber-100 text-amber-600' : 'bg-emerald-100 text-emerald-600'
                    }`}
                  >
                    {isRascunho ? (
                      <Clock className="h-3.5 w-3.5" />
                    ) : (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{formatDateTime(ev.data_registro)}</p>
                    {ev.hash_assinatura && (
                      <p
                        className="flex items-center gap-1 font-mono text-[10px] text-muted-foreground"
                        title={ev.hash_assinatura}
                      >
                        <Lock className="h-2.5 w-2.5" />
                        {ev.hash_assinatura.slice(0, 14)}…
                      </p>
                    )}
                  </div>
                </div>
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                    isRascunho
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-emerald-100 text-emerald-800'
                  }`}
                >
                  {isRascunho ? 'Rascunho' : 'Finalizado'}
                </span>
              </div>

              {/* Content */}
              <div className="mt-4 rounded-xl bg-muted/40 px-4 py-3">
                <pre className="max-h-48 overflow-auto text-xs leading-relaxed text-foreground/80 whitespace-pre-wrap">
                  {ev.conteudo_clinico}
                </pre>
              </div>

              {/* Actions */}
              {isRascunho && (
                <div className="mt-3 flex justify-end">
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-1.5 text-xs"
                    onClick={() => setConfirmTarget(ev)}
                  >
                    <Lock className="h-3 w-3" />
                    Finalizar e bloquear
                  </Button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <ConfirmDialog
        open={confirmTarget !== null}
        title="Finalizar evolução"
        description="Após finalizar, o registro fica imutável e não poderá ser editado. Deseja continuar?"
        confirmLabel="Finalizar"
        loading={finalizing}
        onConfirm={handleFinalize}
        onCancel={() => setConfirmTarget(null)}
      />
    </>
  );
}
