-- =====================================================================
-- Seed de templates globais (dentist_id = null).
-- Reexecutar este arquivo é seguro: usa ON CONFLICT por (kind, title).
-- =====================================================================

-- Garante índice único para o upsert (só cria se ainda não existir).
create unique index if not exists templates_global_uniq
  on public.document_templates (kind, title)
  where dentist_id is null;

insert into public.document_templates (
  dentist_id, kind, title, description, body, variables, pdf_options, version, is_active
)
values (
  null,
  'PRONTUARIO',
  'Prontuário Odontológico — Padrão',
  'Modelo completo baseado em prontuário clínico tradicional (dados do paciente, anamnese, questionário de saúde, exame intrabucal, plano de tratamento e evolução).',
$TPL$
PRONTUÁRIO ODONTOLÓGICO

Profissional: {{NOME_DENTISTA}}
CRO: {{CRO_DENTISTA}}
Data da 1ª consulta: {{DATA_PRIMEIRA_CONSULTA}}


DADOS DO PACIENTE

Nome: {{NOME_PACIENTE}}
RG: {{RG_PACIENTE}}  |  CPF: {{CPF_PACIENTE}}
Data de nascimento: {{DATA_NASCIMENTO}}  |  Idade: {{IDADE}}  |  Sexo: {{SEXO}}
Estado civil: {{ESTADO_CIVIL}}  |  Nacionalidade: {{NACIONALIDADE}}
Profissão: {{PROFISSAO}}
Como conheceu: {{COMO_CONHECEU}}
Endereço: {{ENDERECO}}
Bairro: {{BAIRRO}}  |  CEP: {{CEP}}
Cidade/UF: {{CIDADE}}/{{UF}}
Telefone: {{TELEFONE}}
E-mail: {{EMAIL}}


RESPONSÁVEL (menores de 18 anos)

Nome: {{RESPONSAVEL_NOME}}
RG: {{RESPONSAVEL_RG}}  |  CPF: {{RESPONSAVEL_CPF}}
Telefone: {{RESPONSAVEL_TELEFONE}}
Estado civil: {{RESPONSAVEL_ESTADO_CIVIL}}


ANAMNESE

Última visita ao dentista e como foi a experiência:
{{ULTIMA_VISITA}}

O que motivou a consulta de hoje:
{{MOTIVO_CONSULTA}}

Expectativa em relação ao resultado final:
{{EXPECTATIVA}}


QUESTIONÁRIO DE SAÚDE
{{QUESTIONARIO_SAUDE}}


HÁBITOS
{{HABITOS}}


ANTECEDENTES FAMILIARES
{{ANTECEDENTES_FAMILIARES}}


OBSERVAÇÕES CLÍNICAS ADICIONAIS
{{OBSERVACOES_CLINICAS}}


HISTÓRIA CLÍNICA BUCAL
{{HISTORIA_BUCAL}}


EXAME INTRABUCAL

Lábios: {{LABIOS}}
Gengiva: {{GENGIVA}}
Palato duro: {{PALATO_DURO}}
Palato mole: {{PALATO_MOLE}}
Língua: {{LINGUA}}
Assoalho bucal: {{ASSOALHO_BUCAL}}


PLANO DE TRATAMENTO — CONSENTIMENTO ESCLARECIDO

Opção 1:
{{PLANO_OPCAO1}}

Opção 2:
{{PLANO_OPCAO2}}

Opção escolhida, tempo de execução e informações adicionais:
{{PLANO_ESCOLHIDO}}

Declaro, após ter sido devidamente esclarecido(a) sobre os propósitos, riscos, custos e alternativas de tratamento, que aceito e autorizo a execução do tratamento, comprometendo-me a cumprir as orientações do profissional assistente e arcar com os custos estipulados no orçamento apresentado.


EVOLUÇÃO E INTERCORRÊNCIAS DO TRATAMENTO
{{EVOLUCAO}}


ORÇAMENTO E FORMA DE PAGAMENTO
{{ORCAMENTO}}


Declaro que as informações prestadas são verdadeiras.

Local: {{CIDADE_CONSULTORIO}}     Data: {{DATA_ASSINATURA}}

_________________________________________________
Assinatura do paciente ou responsável legal

_________________________________________________
{{NOME_DENTISTA}} — CRO {{CRO_DENTISTA}}
$TPL$,
  '[
    {"key":"NOME_DENTISTA","label":"Nome do dentista","type":"string","required":true},
    {"key":"CRO_DENTISTA","label":"CRO","type":"string","required":true},
    {"key":"DATA_PRIMEIRA_CONSULTA","label":"Data da 1ª consulta","type":"date","required":true},
    {"key":"NOME_PACIENTE","label":"Nome do paciente","type":"string","required":true},
    {"key":"RG_PACIENTE","label":"RG","type":"string","required":false},
    {"key":"CPF_PACIENTE","label":"CPF","type":"cpf","required":true},
    {"key":"DATA_NASCIMENTO","label":"Data de nascimento","type":"date","required":false},
    {"key":"IDADE","label":"Idade","type":"number","required":false},
    {"key":"SEXO","label":"Sexo","type":"string","required":false},
    {"key":"ESTADO_CIVIL","label":"Estado civil","type":"string","required":false},
    {"key":"NACIONALIDADE","label":"Nacionalidade","type":"string","required":false},
    {"key":"PROFISSAO","label":"Profissão","type":"string","required":false},
    {"key":"COMO_CONHECEU","label":"Como conheceu o consultório","type":"string","required":false},
    {"key":"ENDERECO","label":"Endereço","type":"string","required":false},
    {"key":"BAIRRO","label":"Bairro","type":"string","required":false},
    {"key":"CEP","label":"CEP","type":"cep","required":false},
    {"key":"CIDADE","label":"Cidade","type":"string","required":false},
    {"key":"UF","label":"UF","type":"string","required":false},
    {"key":"TELEFONE","label":"Telefone","type":"phone","required":false},
    {"key":"EMAIL","label":"E-mail","type":"string","required":false},
    {"key":"RESPONSAVEL_NOME","label":"Responsável — Nome","type":"string","required":false},
    {"key":"RESPONSAVEL_RG","label":"Responsável — RG","type":"string","required":false},
    {"key":"RESPONSAVEL_CPF","label":"Responsável — CPF","type":"cpf","required":false},
    {"key":"RESPONSAVEL_TELEFONE","label":"Responsável — Telefone","type":"phone","required":false},
    {"key":"RESPONSAVEL_ESTADO_CIVIL","label":"Responsável — Estado civil","type":"string","required":false},
    {"key":"ULTIMA_VISITA","label":"Última visita ao dentista","type":"string","required":false},
    {"key":"MOTIVO_CONSULTA","label":"Motivo da consulta","type":"string","required":true},
    {"key":"EXPECTATIVA","label":"Expectativa do tratamento","type":"string","required":false},
    {"key":"QUESTIONARIO_SAUDE","label":"Questionário de saúde","type":"string","required":false},
    {"key":"HABITOS","label":"Hábitos","type":"string","required":false},
    {"key":"ANTECEDENTES_FAMILIARES","label":"Antecedentes familiares","type":"string","required":false},
    {"key":"OBSERVACOES_CLINICAS","label":"Observações clínicas","type":"string","required":false},
    {"key":"HISTORIA_BUCAL","label":"História clínica bucal","type":"string","required":false},
    {"key":"LABIOS","label":"Lábios","type":"string","required":false},
    {"key":"GENGIVA","label":"Gengiva","type":"string","required":false},
    {"key":"PALATO_DURO","label":"Palato duro","type":"string","required":false},
    {"key":"PALATO_MOLE","label":"Palato mole","type":"string","required":false},
    {"key":"LINGUA","label":"Língua","type":"string","required":false},
    {"key":"ASSOALHO_BUCAL","label":"Assoalho bucal","type":"string","required":false},
    {"key":"PLANO_OPCAO1","label":"Plano — Opção 1","type":"string","required":false},
    {"key":"PLANO_OPCAO2","label":"Plano — Opção 2","type":"string","required":false},
    {"key":"PLANO_ESCOLHIDO","label":"Plano escolhido","type":"string","required":true},
    {"key":"EVOLUCAO","label":"Evolução do tratamento","type":"string","required":false},
    {"key":"ORCAMENTO","label":"Orçamento","type":"string","required":false},
    {"key":"CIDADE_CONSULTORIO","label":"Cidade do consultório","type":"string","required":true},
    {"key":"DATA_ASSINATURA","label":"Data da assinatura","type":"date","required":true}
  ]'::jsonb,
  '{"pageSize":"A4","fontSize":11,"headerText":"Prontuário Odontológico"}'::jsonb,
  1,
  true
)
on conflict (kind, title) where dentist_id is null
do update set
  body = excluded.body,
  variables = excluded.variables,
  description = excluded.description,
  pdf_options = excluded.pdf_options,
  version = public.document_templates.version + 1,
  updated_at = now();
