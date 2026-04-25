import { useState } from 'react';
import { toast } from 'sonner';
import { PenLine, Save } from 'lucide-react';
import { evolucoesRepository } from '@/services/repositories';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select } from '@/components/ui/select';
import { Field } from '@/components/ui/field';
import { EVOLUCAO_PRESETS } from './evolucaoTemplates';
import type { EvolucaoProntuario, UUID } from '@/types';

interface NovaEvolucaoFormProps {
  pacienteId: UUID;
  dentistaId: UUID;
  defaultPresetIndex?: number;
  /** Chamado após salvar (rascunho ou finalizado). Retorna a evolução criada para
   *  integração futura com DocumentGeneratorService e CFO_ID. */
  onSave: (evolucao: EvolucaoProntuario) => void;
}

export function NovaEvolucaoForm({ pacienteId, dentistaId, defaultPresetIndex = 0, onSave }: NovaEvolucaoFormProps) {
  const [presetIdx, setPresetIdx] = useState(defaultPresetIndex);
  const [conteudo, setConteudo] = useState(() => EVOLUCAO_PRESETS[defaultPresetIndex]?.body ?? '');
  const [saving, setSaving] = useState(false);
  const [finalizing, setFinalizing] = useState(false);

  const applyPreset = (idx: number) => {
    setPresetIdx(idx);
    setConteudo(EVOLUCAO_PRESETS[idx].body);
  };

  const createAndOptionallyFinalize = async (shouldFinalize: boolean) => {
    if (!conteudo.trim()) {
      toast.error('Preencha o conteúdo da evolução.');
      return;
    }
    shouldFinalize ? setFinalizing(true) : setSaving(true);
    try {
      let evolucao = await evolucoesRepository.create({
        paciente_id: pacienteId,
        dentista_id: dentistaId,
        conteudo_clinico: conteudo.trim(),
      });
      if (shouldFinalize) {
        evolucao = await evolucoesRepository.finalize(evolucao.id, evolucao.conteudo_clinico);
      }
      toast.success(shouldFinalize ? 'Evolução finalizada.' : 'Rascunho salvo.');
      setConteudo('');
      setPresetIdx(0);
      onSave(evolucao);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSaving(false);
      setFinalizing(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <Field label="Template" htmlFor="evolucao-preset">
        <Select
          id="evolucao-preset"
          value={String(presetIdx)}
          onChange={(e) => applyPreset(Number(e.target.value))}
        >
          {EVOLUCAO_PRESETS.map((p, i) => (
            <option key={i} value={i}>
              {p.label}
            </option>
          ))}
        </Select>
      </Field>

      <Field label="Conteúdo clínico" htmlFor="evolucao-conteudo" required>
        <Textarea
          id="evolucao-conteudo"
          rows={12}
          value={conteudo}
          onChange={(e) => setConteudo(e.target.value)}
          placeholder="Descreva a evolução clínica..."
          className="font-mono text-sm"
        />
      </Field>

      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => createAndOptionallyFinalize(false)}
          disabled={saving || finalizing}
        >
          <Save className="mr-1.5 h-4 w-4" />
          {saving ? 'Salvando...' : 'Salvar rascunho'}
        </Button>
        <Button
          type="button"
          onClick={() => createAndOptionallyFinalize(true)}
          disabled={saving || finalizing}
        >
          <PenLine className="mr-1.5 h-4 w-4" />
          {finalizing ? 'Finalizando...' : 'Finalizar e bloquear'}
        </Button>
      </div>
    </div>
  );
}
