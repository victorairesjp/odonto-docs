export interface EvolucaoPreset {
  label: string;
  body: string;
}

export const EVOLUCAO_PRESETS: EvolucaoPreset[] = [
  { label: 'Em branco', body: '' },
  {
    label: 'Prontuário inicial (anamnese completa)',
    body: `PRONTUÁRIO INICIAL

FICHA DE ANAMNESE

Qual a última vez que você foi ao dentista? Como foi a experiência?

O que fez você me procurar hoje?

Como você imagina o seu sorriso no final do nosso tratamento?


QUESTIONÁRIO DE SAÚDE

Sofre de alguma doença: ( ) Sim ( ) Não — Qual(is):
Está em tratamento médico atualmente? ( ) Sim ( ) Não
Está fazendo uso de alguma medicação? ( ) Sim ( ) Não — Qual(is):
Gravidez: ( ) Sim ( ) Não — Trimestre:
Está amamentando? ( ) Sim ( ) Não
Alérgico? ( ) Sim ( ) Não — Qual(is):
Já foi operado? ( ) Sim ( ) Não — Qual(is):
Teve problemas com a cicatrização? ( ) Sim ( ) Não
Teve problemas com a anestesia? ( ) Sim ( ) Não
Teve problemas de hemorragia? ( ) Sim ( ) Não
Pratica atividade física? ( ) Sim ( ) Não

Doenças sistêmicas:
Problemas Cardíacos: ( ) Sim ( ) Não
Problemas Renais: ( ) Sim ( ) Não
Problemas Gástricos: ( ) Sim ( ) Não
Problemas Respiratórios: ( ) Sim ( ) Não
Diabetes: ( ) Sim ( ) Não
Hipertensão Arterial: ( ) Sim ( ) Não

Hábitos:
Onicofagia: ( ) Sim ( ) Não
Cigarro: ( ) Sim ( ) Não
Bruxismo: ( ) Sim ( ) Não
Apertar dentes: ( ) Sim ( ) Não
Morder objetos: ( ) Sim ( ) Não

Antecedentes familiares:

Outras observações:


HISTÓRIA CLÍNICA BUCAL

Sangramento gengival: ( ) Sim ( ) Não
Já fez tratamento endodôntico? ( ) Sim ( ) Não
Apresenta dor de dente? ( ) Sim ( ) Não
Usuário de prótese? ( ) Sim ( ) Não
Usuário de aparelho ortodôntico? ( ) Sim ( ) Não
Realiza higiene bucal? ( ) Sim ( ) Não
  ( ) Escova ( ) Pasta ( ) Fio dental ( ) Enxaguante — Vezes ao dia:
Sente mau hálito? ( ) Sim ( ) Não
Apresenta sensibilidade dentária? ( ) Sim ( ) Não
Respira pela boca? ( ) Sim ( ) Não


EXAME INTRABUCAL

Lábios:
Gengiva:
Palato duro:
Palato mole:
Língua:
Assoalho bucal:


PLANO DE TRATAMENTO

Opção 1:
Opção 2:
Opção escolhida / observações:`,
  },
  {
    label: 'Anamnese inicial',
    body: `ANAMNESE INICIAL

Queixa principal:

História da doença atual:

Antecedentes médicos relevantes:

Medicamentos em uso:

Alergias:

Hábitos (tabagismo, etilismo, bruxismo):

Exame físico intrabucal:
- Lábios:
- Gengiva:
- Dentes:
- Mucosa:

Hipótese diagnóstica:

Plano de tratamento proposto:`,
  },
  {
    label: 'Retorno / consulta de rotina',
    body: `RETORNO DE CONSULTA

Data:

Relato do paciente:

Procedimento realizado:

Material/anestesia utilizados:

Observações clínicas:

Orientações fornecidas:

Próximo passo:`,
  },
  {
    label: 'Procedimento cirúrgico',
    body: `PROCEDIMENTO CIRÚRGICO

Dente(s) envolvido(s):

Tipo de cirurgia:

Anestesia:  ( ) Local  ( ) Regional  Anestésico:

Técnica utilizada:

Intercorrências:  ( ) Nenhuma  ( ) Descrever:

Material de sutura:

Orientações pós-operatórias fornecidas:

Retorno agendado para:`,
  },
  {
    label: 'Procedimento restaurador',
    body: `PROCEDIMENTO RESTAURADOR

Dente(s):

Face(s):

Material restaurador:

Anestesia:  ( ) Sim  ( ) Não

Preparo cavitário:

Resultado final:

Observações:`,
  },
  {
    label: 'Orientações pós-operatórias',
    body: `ORIENTAÇÕES PÓS-OPERATÓRIAS

Procedimento realizado:

Orientações transmitidas:
- Não ingerir alimentos quentes por 2 horas.
- Manter repouso nas primeiras 24 horas.
- Evitar esforço físico intenso por 48 horas.
- Medicação prescrita:

Sinais de alerta informados:

Retorno agendado:`,
  },
];
