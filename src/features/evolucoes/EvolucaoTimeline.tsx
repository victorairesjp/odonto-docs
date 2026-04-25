import { useState } from 'react';
import { toast } from 'sonner';
import { CheckCircle, Clock, Lock } from 'lucide-react';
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
      <p className="text-muted-foreground py-6 text-center text-sm">Carregando evoluções...</p>
    );
  }

  if (evolucoes.length === 0) {
    return (
      <p className="text-muted-foreground py-6 text-center text-sm">
        Nenhuma evolução registrada.
      </p>
    );
  }

  return (
    <>
      <ol className="relative flex flex-col gap-0 border-l border-dashed pl-6">
        {evolucoes.map((ev) => {
          const isRascunho = ev.status === 'rascunho';
          return (
            <li key={ev.id} className="relative pb-8 last:pb-0">
              {/* dot */}
              <span
                className={`absolute -left-[1.1rem] flex h-5 w-5 items-center justify-center rounded-full ring-4 ring-background ${
                  isRascunho
                    ? 'bg-yellow-400'
                    : 'bg-green-500'
                }`}
              >
                {isRascunho ? (
                  <Clock className="h-3 w-3 text-white" />
                ) : (
                  <CheckCircle className="h-3 w-3 text-white" />
                )}
              </span>

              <div className="ml-2 flex flex-col gap-1.5">
                {/* meta row */}
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold">
                    {formatDateTime(ev.data_registro)}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                      isRascunho
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-green-100 text-green-800'
                    }`}
                  >
                    {isRascunho ? 'Rascunho' : 'Finalizado'}
                  </span>
                  {ev.hash_assinatura && (
                    <span
                      className="text-muted-foreground flex items-center gap-1 font-mono text-xs"
                      title={ev.hash_assinatura}
                    >
                      <Lock className="h-3 w-3" />
                      {ev.hash_assinatura.slice(0, 12)}…
                    </span>
                  )}
                </div>

                {/* content */}
                <pre className="bg-muted/30 max-h-48 overflow-auto rounded-md p-3 text-xs leading-relaxed whitespace-pre-wrap">
                  {ev.conteudo_clinico}
                </pre>

                {/* actions */}
                {isRascunho && (
                  <div className="flex justify-end">
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-xs"
                      onClick={() => setConfirmTarget(ev)}
                    >
                      <Lock className="mr-1 h-3 w-3" />
                      Finalizar e bloquear
                    </Button>
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ol>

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
