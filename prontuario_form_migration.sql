-- Permite que generated_documents seja criado sem um template de banco de dados,
-- possibilitando formulários dedicados (ex: ProntuarioFormPage) que geram PDF diretamente.
ALTER TABLE public.generated_documents
  ALTER COLUMN template_id DROP NOT NULL,
  ALTER COLUMN template_version SET DEFAULT 1;
