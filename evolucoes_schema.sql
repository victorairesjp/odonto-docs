-- =====================================================================
-- Prontuário Odonto — Evoluções Clínicas (timeline imutável)
-- =====================================================================

CREATE TABLE IF NOT EXISTS public.evolucoes_prontuario (
  id               uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  paciente_id      uuid        NOT NULL REFERENCES public.patients(id)  ON DELETE CASCADE,
  dentista_id      uuid        NOT NULL REFERENCES public.dentists(id)  ON DELETE CASCADE,
  conteudo_clinico text        NOT NULL,
  data_registro    timestamptz NOT NULL DEFAULT now(),
  status           text        NOT NULL DEFAULT 'rascunho'
                               CHECK (status IN ('rascunho', 'finalizado')),
  hash_assinatura  text
);

CREATE INDEX IF NOT EXISTS evolucoes_paciente_idx  ON public.evolucoes_prontuario(paciente_id);
CREATE INDEX IF NOT EXISTS evolucoes_dentista_idx  ON public.evolucoes_prontuario(dentista_id);
CREATE INDEX IF NOT EXISTS evolucoes_data_idx      ON public.evolucoes_prontuario(data_registro DESC);

-- Imutabilidade: registros 'finalizado' não podem ser alterados nem excluídos.
CREATE OR REPLACE FUNCTION public.prevent_evolucao_finalizada_modify()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF OLD.status = 'finalizado' THEN
    RAISE EXCEPTION 'Registro finalizado é imutável e não pode ser alterado.';
  END IF;
  IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS evolucao_no_modify_finalizado ON public.evolucoes_prontuario;
CREATE TRIGGER evolucao_no_modify_finalizado
  BEFORE UPDATE OR DELETE ON public.evolucoes_prontuario
  FOR EACH ROW EXECUTE FUNCTION public.prevent_evolucao_finalizada_modify();

-- RLS
ALTER TABLE public.evolucoes_prontuario ENABLE ROW LEVEL SECURITY;

CREATE POLICY evolucoes_owner ON public.evolucoes_prontuario
  FOR ALL USING (dentista_id = auth.uid()) WITH CHECK (dentista_id = auth.uid());

GRANT SELECT, INSERT, UPDATE, DELETE ON public.evolucoes_prontuario TO authenticated;
