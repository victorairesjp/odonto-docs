import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { ArrowLeft, ChevronDown, ChevronUp, Eye, Save } from 'lucide-react';
import { useAuth, useDentistProfile } from '@/features/auth';
import { usePatient } from '@/features/patients';
import { generatedDocumentsRepository } from '@/services/repositories';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Field } from '@/components/ui/field';
import { Card, CardContent } from '@/components/ui/card';
import { maskCpf, maskPhone, maskCep, computeAge, formatDatePtBR } from '@/utils/format';
import { cn } from '@/lib/utils';
import type { GeneratedDocument } from '@/types';

// ─── Types ────────────────────────────────────────────────────────────────────

type YN = 'Sim' | 'Não' | '';

interface PData {
  // Dados do paciente
  nome: string; rg: string; cpf: string; dataNascimento: string;
  profissao: string; sexo: string; nacionalidade: string; estadoCivil: string;
  comoConheceu: string; endereco: string; bairro: string; cep: string;
  cidade: string; uf: string; celular: string; email: string;
  // Responsável
  respNome: string; respRg: string; respCpf: string; respCelular: string; respEstadoCivil: string;
  // Anamnese
  ultimaVisita: string; motivoConsulta: string; expectativa: string;
  // Saúde geral
  sofre: YN; sofreQual: string;
  tratMedico: YN;
  medicacao: YN; medicacaoQual: string;
  nomeMedico: string;
  gravidez: YN; gravidezTrimestre: string;
  amamentando: YN;
  alergico: YN; alergiaQual: string;
  operado: YN; operadoQual: string;
  cicatrizacao: YN; anestesia: YN; hemorragia: YN;
  anestesiaLocal: YN; problemaAnestLocal: YN;
  atividadeFisica: YN;
  // Doenças
  cardiaco: YN; renal: YN; gastrico: YN; respiratorio: YN;
  alergicoDoen: YN; articular: YN; diabetes: YN; hipertensao: YN;
  // Hábitos
  onicofagia: YN; cigarro: YN; etilista: YN; cafe: YN;
  chuparDedo: YN; bruxismo: YN; apertar: YN; morderObjetos: YN;
  antecedentes: string; outrasObs: string;
  // História bucal
  sangramento: YN; endodontico: YN; dorDente: YN; protese: YN;
  aparelho: YN; aparelhoTempo: string;
  higiene: YN; higieneItens: string[]; higieneVezes: string;
  mauHalito: YN; escoveLingua: YN;
  sensibilidade: YN; sensibilidadeTipos: string[];
  respiraBoca: YN;
  // Exame intrabucal
  labios: string; gengiva: string; palatoDuro: string;
  palatoMole: string; lingua: string; assoalho: string;
  // Plano de tratamento
  plano1: string; plano2: string; planoEscolhido: string;
}

const empty: PData = {
  nome: '', rg: '', cpf: '', dataNascimento: '', profissao: '', sexo: '',
  nacionalidade: '', estadoCivil: '', comoConheceu: '', endereco: '', bairro: '',
  cep: '', cidade: '', uf: '', celular: '', email: '',
  respNome: '', respRg: '', respCpf: '', respCelular: '', respEstadoCivil: '',
  ultimaVisita: '', motivoConsulta: '', expectativa: '',
  sofre: '', sofreQual: '', tratMedico: '', medicacao: '', medicacaoQual: '',
  nomeMedico: '', gravidez: '', gravidezTrimestre: '', amamentando: '',
  alergico: '', alergiaQual: '', operado: '', operadoQual: '',
  cicatrizacao: '', anestesia: '', hemorragia: '', anestesiaLocal: '',
  problemaAnestLocal: '', atividadeFisica: '',
  cardiaco: '', renal: '', gastrico: '', respiratorio: '', alergicoDoen: '',
  articular: '', diabetes: '', hipertensao: '',
  onicofagia: '', cigarro: '', etilista: '', cafe: '', chuparDedo: '',
  bruxismo: '', apertar: '', morderObjetos: '',
  antecedentes: '', outrasObs: '',
  sangramento: '', endodontico: '', dorDente: '', protese: '',
  aparelho: '', aparelhoTempo: '', higiene: '', higieneItens: [],
  higieneVezes: '', mauHalito: '', escoveLingua: '',
  sensibilidade: '', sensibilidadeTipos: [], respiraBoca: '',
  labios: '', gengiva: '', palatoDuro: '', palatoMole: '', lingua: '', assoalho: '',
  plano1: '', plano2: '', planoEscolhido: '',
};

// ─── Sub-components ───────────────────────────────────────────────────────────

function SN({
  label, value, onChange, children,
}: {
  label: string; value: YN; onChange: (v: 'Sim' | 'Não') => void; children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-sm text-foreground">{label}</span>
        <div className="flex gap-1.5">
          {(['Sim', 'Não'] as const).map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => onChange(opt)}
              className={cn(
                'rounded-full px-3.5 py-1 text-xs font-medium transition-all border',
                value === opt
                  ? opt === 'Sim'
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-muted-foreground/15 text-foreground border-muted-foreground/25'
                  : 'bg-transparent text-muted-foreground border-border hover:bg-muted',
              )}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>
      {value === 'Sim' && children && (
        <div className="pl-1 pt-1">{children}</div>
      )}
    </div>
  );
}

function CheckGroup({
  label, options, value, onChange,
}: {
  label: string; options: string[]; value: string[]; onChange: (v: string[]) => void;
}) {
  const toggle = (opt: string) =>
    onChange(value.includes(opt) ? value.filter((x) => x !== opt) : [...value, opt]);
  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm text-muted-foreground">{label}</span>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => toggle(opt)}
            className={cn(
              'rounded-full px-3 py-1 text-xs font-medium transition-all border',
              value.includes(opt)
                ? 'bg-primary text-primary-foreground border-primary'
                : 'bg-transparent text-muted-foreground border-border hover:bg-muted',
            )}
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
}

function Section({
  title, children, defaultOpen = true,
}: {
  title: string; children: React.ReactNode; defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <Card className="overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between px-6 py-4 text-left transition-colors hover:bg-muted/30"
      >
        <span className="font-semibold text-sm">{title}</span>
        {open
          ? <ChevronUp className="h-4 w-4 text-muted-foreground" />
          : <ChevronDown className="h-4 w-4 text-muted-foreground" />
        }
      </button>
      {open && (
        <CardContent className="grid gap-4 border-t pt-5 md:grid-cols-2">{children}</CardContent>
      )}
    </Card>
  );
}

function Full({ children }: { children: React.ReactNode }) {
  return <div className="md:col-span-2">{children}</div>;
}

// ─── PDF Builder ──────────────────────────────────────────────────────────────

function yn(v: YN) { return v || '( ) Sim  ( ) Não'; }
function row(label: string, value: string) { return `${label}: ${value || '—'}`; }
function snRow(label: string, v: YN, detail?: string) {
  return `${label}: ${yn(v)}${v === 'Sim' && detail ? `  — ${detail}` : ''}`;
}

async function generatePdf(d: PData, dentistName: string, cro: string, _patientName: string): Promise<Blob> {
  const [{ default: pdfMake }, { default: pdfFonts }] = await Promise.all([
    import('pdfmake/build/pdfmake'),
    import('pdfmake/build/vfs_fonts'),
  ]);
  (pdfMake as unknown as { vfs: unknown }).vfs =
    (pdfFonts as unknown as { pdfMake?: { vfs: unknown }; vfs?: unknown }).pdfMake?.vfs ??
    (pdfFonts as unknown as { vfs: unknown }).vfs;

  const section = (title: string) => ({
    text: title,
    fontSize: 11,
    bold: true,
    margin: [0, 14, 0, 6] as [number, number, number, number],
    decoration: 'underline' as const,
  });

  const line = (text: string) => ({
    text,
    fontSize: 10,
    margin: [0, 2, 0, 2] as [number, number, number, number],
  });

  const idade = computeAge(d.dataNascimento);

  const doc = {
    pageSize: 'A4',
    pageMargins: [45, 60, 45, 60],
    defaultStyle: { fontSize: 10 },
    header: {
      text: `${dentistName}  |  ${cro}`,
      alignment: 'center' as const,
      fontSize: 9,
      color: '#666',
      margin: [0, 20, 0, 0],
    },
    content: [
      { text: 'PRONTUÁRIO ODONTOLÓGICO', style: 'title' },

      section('DADOS DO PACIENTE'),
      line(row('Nome', d.nome)),
      line(`RG: ${d.rg || '—'}     CPF: ${d.cpf || '—'}`),
      line(`Data de nascimento: ${formatDatePtBR(d.dataNascimento) || '—'}     Idade: ${idade ?? '—'}     Sexo: ${d.sexo || '—'}`),
      line(`Estado civil: ${d.estadoCivil || '—'}     Nacionalidade: ${d.nacionalidade || '—'}`),
      line(row('Profissão', d.profissao)),
      line(row('Como conheceu o consultório', d.comoConheceu)),
      line(`Endereço: ${d.endereco || '—'}     Bairro: ${d.bairro || '—'}     CEP: ${d.cep || '—'}`),
      line(`Cidade: ${d.cidade || '—'}     UF: ${d.uf || '—'}`),
      line(`Celular: ${d.celular || '—'}     E-mail: ${d.email || '—'}`),

      ...(d.respNome ? [
        section('DADOS DO RESPONSÁVEL'),
        line(row('Nome', d.respNome)),
        line(`RG: ${d.respRg || '—'}     CPF: ${d.respCpf || '—'}`),
        line(`Celular: ${d.respCelular || '—'}     Estado civil: ${d.respEstadoCivil || '—'}`),
      ] : []),

      section('FICHA DE ANAMNESE'),
      line('Última visita ao dentista e como foi a experiência:'),
      line(d.ultimaVisita || '—'),
      line('O que motivou a consulta de hoje:'),
      line(d.motivoConsulta || '—'),
      line('Expectativa em relação ao resultado final:'),
      line(d.expectativa || '—'),

      section('QUESTIONÁRIO DE SAÚDE'),
      line(snRow('Sofre de alguma doença', d.sofre, d.sofreQual)),
      line(snRow('Está em tratamento médico atualmente', d.tratMedico)),
      line(snRow('Faz uso de alguma medicação', d.medicacao, d.medicacaoQual)),
      ...(d.nomeMedico ? [line(row('Nome do médico / telefone', d.nomeMedico))] : []),
      line(snRow('Gravidez', d.gravidez, d.gravidezTrimestre ? `${d.gravidezTrimestre}º trimestre` : '')),
      line(snRow('Está amamentando', d.amamentando)),
      line(snRow('Alérgico(a)', d.alergico, d.alergiaQual)),
      line(snRow('Já foi operado(a)', d.operado, d.operadoQual)),
      line(snRow('Problemas com cicatrização', d.cicatrizacao)),
      line(snRow('Problemas com anestesia', d.anestesia)),
      line(snRow('Problemas de hemorragia', d.hemorragia)),
      line(snRow('Já tomou anestesia local odontológica', d.anestesiaLocal)),
      line(snRow('Problemas com anestésico local', d.problemaAnestLocal)),
      line(snRow('Pratica atividade física', d.atividadeFisica)),

      { text: 'Doenças sistêmicas:', fontSize: 10, bold: true, margin: [0, 6, 0, 2] },
      line(`Cardíacos: ${yn(d.cardiaco)}   Renais: ${yn(d.renal)}   Gástricos: ${yn(d.gastrico)}   Respiratórios: ${yn(d.respiratorio)}`),
      line(`Alérgicos: ${yn(d.alergicoDoen)}   Articulares/Reumatismo: ${yn(d.articular)}   Diabetes: ${yn(d.diabetes)}   Hipertensão: ${yn(d.hipertensao)}`),

      { text: 'Hábitos:', fontSize: 10, bold: true, margin: [0, 6, 0, 2] },
      line(`Onicofagia: ${yn(d.onicofagia)}   Cigarro: ${yn(d.cigarro)}   Etilista: ${yn(d.etilista)}   Café: ${yn(d.cafe)}`),
      line(`Chupar dedo: ${yn(d.chuparDedo)}   Bruxismo: ${yn(d.bruxismo)}   Apertar dentes: ${yn(d.apertar)}   Morder objetos: ${yn(d.morderObjetos)}`),

      ...(d.antecedentes ? [line(`Antecedentes familiares: ${d.antecedentes}`)] : []),
      ...(d.outrasObs ? [line(`Outras observações: ${d.outrasObs}`)] : []),

      section('HISTÓRIA CLÍNICA BUCAL'),
      line(snRow('Sangramento gengival', d.sangramento)),
      line(snRow('Tratamento endodôntico', d.endodontico)),
      line(snRow('Dor de dente', d.dorDente)),
      line(snRow('Usuário de prótese', d.protese)),
      line(snRow('Usuário de aparelho ortodôntico', d.aparelho, d.aparelhoTempo ? `há ${d.aparelhoTempo}` : '')),
      line(`Higiene bucal: ${yn(d.higiene)}${d.higiene === 'Sim' ? `  —  ${d.higieneItens.join(', ') || '—'}  —  ${d.higieneVezes || '—'}x/dia` : ''}`),
      line(snRow('Mau hálito', d.mauHalito)),
      line(snRow('Escova a língua', d.escoveLingua)),
      line(`Sensibilidade dentária: ${yn(d.sensibilidade)}${d.sensibilidade === 'Sim' && d.sensibilidadeTipos.length ? `  —  ${d.sensibilidadeTipos.join(', ')}` : ''}`),
      line(snRow('Respira pela boca', d.respiraBoca)),

      section('EXAME INTRABUCAL'),
      line(row('Lábios', d.labios)),
      line(row('Gengiva', d.gengiva)),
      line(row('Palato duro', d.palatoDuro)),
      line(row('Palato mole', d.palatoMole)),
      line(row('Língua', d.lingua)),
      line(row('Assoalho bucal', d.assoalho)),

      section('PLANO DE TRATAMENTO — CONSENTIMENTO ESCLARECIDO'),
      line(`Opção 1: ${d.plano1 || '—'}`),
      line(`Opção 2: ${d.plano2 || '—'}`),
      line(`Opção escolhida / informações adicionais: ${d.planoEscolhido || '—'}`),

      { text: '\nDeclaro que as informações acima prestadas são totalmente verdadeiras.', fontSize: 9, margin: [0, 16, 0, 24] },

      {
        columns: [
          { text: `______________________________\nAssinatura do paciente\nou responsável legal`, fontSize: 9, alignment: 'center' },
          { text: `______________________________\n${dentistName}\n${cro}`, fontSize: 9, alignment: 'center' },
        ],
        margin: [0, 0, 0, 0],
      },
    ],
    styles: {
      title: { fontSize: 16, bold: true, alignment: 'center' as const, margin: [0, 0, 0, 4] as [number, number, number, number] },
    },
  };

  return new Promise<Blob>((resolve) => {
    (pdfMake as unknown as { createPdf: (d: unknown) => { getBlob: (cb: (b: Blob) => void) => void } })
      .createPdf(doc)
      .getBlob((blob) => resolve(blob));
  });
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function ProntuarioFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { dentist } = useDentistProfile();
  const { patient, loading: patLoading } = usePatient(id);

  const [data, setData] = useState<PData>(empty);
  const [saving, setSaving] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const previewRef = useRef<string | null>(null);

  // Pré-preenche com dados do paciente
  useEffect(() => {
    if (!patient) return;
    const addr = patient.address ?? {};
    setData((prev) => ({
      ...prev,
      nome: patient.full_name ?? '',
      cpf: patient.cpf ?? '',
      rg: patient.rg ?? '',
      dataNascimento: patient.birth_date ?? '',
      sexo: patient.gender ?? '',
      celular: patient.phone ?? '',
      email: patient.email ?? '',
      endereco: [addr.street, addr.number, addr.complement].filter(Boolean).join(', '),
      bairro: addr.district ?? '',
      cep: addr.zip ?? '',
      cidade: addr.city ?? '',
      uf: addr.state ?? '',
    }));
  }, [patient?.id]);

  useEffect(() => {
    return () => {
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    };
  }, []);

  const set = <K extends keyof PData>(k: K) => (v: PData[K]) =>
    setData((prev) => ({ ...prev, [k]: v }));

  const setStr = (k: keyof PData) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setData((prev) => ({ ...prev, [k]: e.target.value }));

  const setMask = (k: keyof PData, mask: (v: string) => string) =>
    (e: React.ChangeEvent<HTMLInputElement>) =>
      setData((prev) => ({ ...prev, [k]: mask(e.target.value) }));

  const getDentistInfo = () => ({
    name: dentist?.full_name ?? user?.email ?? '',
    cro: dentist ? `CRO/${dentist.cro_state} ${dentist.cro_number}` : '',
  });

  const buildPdf = async () => {
    const { name, cro } = getDentistInfo();
    return generatePdf(data, name, cro, patient?.full_name ?? '');
  };

  const handlePreview = async () => {
    setPreviewLoading(true);
    try {
      const blob = await buildPdf();
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
      const url = URL.createObjectURL(blob);
      previewRef.current = url;
      setPreviewUrl(url);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleSave = async () => {
    if (!user || !patient) return;
    if (!data.motivoConsulta.trim()) {
      toast.error('Informe o motivo da consulta.');
      return;
    }
    setSaving(true);
    try {
      const blob = await buildPdf();
      const renderedBody = Object.entries(data)
        .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : v}`)
        .join('\n');

      const payload: Omit<GeneratedDocument, 'id' | 'created_at' | 'updated_at'> = {
        dentist_id: user.id,
        patient_id: patient.id,
        template_id: null,
        template_version: 1,
        kind: 'PRONTUARIO',
        title: `Prontuário — ${patient.full_name}`,
        rendered_body: renderedBody,
        data_snapshot: data as unknown as Record<string, unknown>,
        pdf_storage_path: null,
        pdf_hash_sha256: null,
        status: 'DRAFT',
        patient_signature: null,
        patient_signed_at: null,
        dentist_signature: null,
        dentist_signed_at: null,
        signed_pdf_storage_path: null,
      };

      // Disponibiliza blob para download imediato (antes de navegar)
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Prontuario_${patient.full_name}.pdf`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 5000);

      await generatedDocumentsRepository.create(payload);
      toast.success('Prontuário salvo');
      navigate(`/pacientes/${id}/prontuario`);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  if (patLoading) {
    return <div className="text-muted-foreground mx-auto max-w-3xl py-10 text-center text-sm">Carregando...</div>;
  }

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-4 pb-28">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-xl font-bold tracking-tight">
            Prontuário — {patient?.full_name}
          </h1>
          <p className="text-muted-foreground text-sm">Preencha o formulário e gere o PDF ao finalizar</p>
        </div>
      </div>

      {/* ── Seção 1: Dados do Paciente ── */}
      <Section title="Dados do Paciente">
        <Field label="Nome completo" htmlFor="nome" required>
          <Input id="nome" value={data.nome} onChange={setStr('nome')} />
        </Field>
        <Field label="CPF" htmlFor="cpf">
          <Input id="cpf" value={data.cpf} onChange={setMask('cpf', maskCpf)} inputMode="numeric" />
        </Field>
        <Field label="RG" htmlFor="rg">
          <Input id="rg" value={data.rg} onChange={setStr('rg')} />
        </Field>
        <Field label="Data de nascimento" htmlFor="dn">
          <Input id="dn" type="date" value={data.dataNascimento} onChange={setStr('dataNascimento')} />
        </Field>
        <Field label="Sexo" htmlFor="sexo">
          <select id="sexo" value={data.sexo} onChange={setStr('sexo')}
            className="flex h-10 w-full rounded-xl border border-input bg-card px-4 py-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <option value="">—</option>
            {['Feminino', 'Masculino', 'Outro'].map((o) => <option key={o}>{o}</option>)}
          </select>
        </Field>
        <Field label="Estado civil" htmlFor="ec">
          <select id="ec" value={data.estadoCivil} onChange={setStr('estadoCivil')}
            className="flex h-10 w-full rounded-xl border border-input bg-card px-4 py-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <option value="">—</option>
            {['Solteiro(a)', 'Casado(a)', 'Divorciado(a)', 'Viúvo(a)', 'União estável'].map((o) => <option key={o}>{o}</option>)}
          </select>
        </Field>
        <Field label="Profissão" htmlFor="prof">
          <Input id="prof" value={data.profissao} onChange={setStr('profissao')} />
        </Field>
        <Field label="Nacionalidade" htmlFor="nac">
          <Input id="nac" value={data.nacionalidade} onChange={setStr('nacionalidade')} placeholder="Brasileiro(a)" />
        </Field>
        <Field label="Como conheceu o consultório" htmlFor="como">
          <Input id="como" value={data.comoConheceu} onChange={setStr('comoConheceu')} />
        </Field>
        <Field label="Celular" htmlFor="cel">
          <Input id="cel" value={data.celular} onChange={setMask('celular', maskPhone)} inputMode="numeric" />
        </Field>
        <Full>
          <Field label="Endereço (rua, número, complemento)" htmlFor="end">
            <Input id="end" value={data.endereco} onChange={setStr('endereco')} />
          </Field>
        </Full>
        <Field label="Bairro" htmlFor="bairro">
          <Input id="bairro" value={data.bairro} onChange={setStr('bairro')} />
        </Field>
        <Field label="CEP" htmlFor="cep">
          <Input id="cep" value={data.cep} onChange={setMask('cep', maskCep)} inputMode="numeric" />
        </Field>
        <Field label="Cidade" htmlFor="cidade">
          <Input id="cidade" value={data.cidade} onChange={setStr('cidade')} />
        </Field>
        <Field label="UF" htmlFor="uf">
          <Input id="uf" value={data.uf} onChange={setStr('uf')} maxLength={2} />
        </Field>
      </Section>

      {/* ── Seção 2: Responsável ── */}
      <Section title="Dados do Responsável (menores de 18 anos)" defaultOpen={false}>
        <Field label="Nome" htmlFor="rNome">
          <Input id="rNome" value={data.respNome} onChange={setStr('respNome')} />
        </Field>
        <Field label="CPF" htmlFor="rCpf">
          <Input id="rCpf" value={data.respCpf} onChange={setMask('respCpf', maskCpf)} inputMode="numeric" />
        </Field>
        <Field label="RG" htmlFor="rRg">
          <Input id="rRg" value={data.respRg} onChange={setStr('respRg')} />
        </Field>
        <Field label="Celular" htmlFor="rCel">
          <Input id="rCel" value={data.respCelular} onChange={setMask('respCelular', maskPhone)} inputMode="numeric" />
        </Field>
        <Field label="Estado civil" htmlFor="rEc">
          <select id="rEc" value={data.respEstadoCivil} onChange={setStr('respEstadoCivil')}
            className="flex h-10 w-full rounded-xl border border-input bg-card px-4 py-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <option value="">—</option>
            {['Solteiro(a)', 'Casado(a)', 'Divorciado(a)', 'Viúvo(a)'].map((o) => <option key={o}>{o}</option>)}
          </select>
        </Field>
      </Section>

      {/* ── Seção 3: Anamnese ── */}
      <Section title="Ficha de Anamnese">
        <Full>
          <Field label="Qual a última vez que você foi ao dentista? Como foi a experiência?" htmlFor="uv" required>
            <Textarea id="uv" rows={3} value={data.ultimaVisita} onChange={setStr('ultimaVisita')} />
          </Field>
        </Full>
        <Full>
          <Field label="O que fez você me procurar hoje?" htmlFor="mc" required>
            <Textarea id="mc" rows={3} value={data.motivoConsulta} onChange={setStr('motivoConsulta')} />
          </Field>
        </Full>
        <Full>
          <Field label="Como você imagina o seu sorriso no final do tratamento?" htmlFor="exp">
            <Textarea id="exp" rows={3} value={data.expectativa} onChange={setStr('expectativa')} />
          </Field>
        </Full>
      </Section>

      {/* ── Seção 4: Questionário de Saúde ── */}
      <Section title="Questionário de Saúde">
        <Full><SN label="Sofre de alguma doença?" value={data.sofre} onChange={set('sofre')}>
          <Field label="Qual(is)?" htmlFor="sofreQ"><Input id="sofreQ" value={data.sofreQual} onChange={setStr('sofreQual')} /></Field>
        </SN></Full>
        <Full><SN label="Está em tratamento médico atualmente?" value={data.tratMedico} onChange={set('tratMedico')} /></Full>
        <Full><SN label="Está fazendo uso de alguma medicação?" value={data.medicacao} onChange={set('medicacao')}>
          <Field label="Qual(is)?" htmlFor="medQ"><Input id="medQ" value={data.medicacaoQual} onChange={setStr('medicacaoQual')} /></Field>
        </SN></Full>
        <Full>
          <Field label="Nome do médico / telefone" htmlFor="medNome">
            <Input id="medNome" value={data.nomeMedico} onChange={setStr('nomeMedico')} />
          </Field>
        </Full>
        <Full><SN label="Gravidez?" value={data.gravidez} onChange={set('gravidez')}>
          <Field label="Trimestre" htmlFor="gTri"><Input id="gTri" value={data.gravidezTrimestre} onChange={setStr('gravidezTrimestre')} placeholder="Ex: 1º" /></Field>
        </SN></Full>
        <Full><SN label="Está amamentando?" value={data.amamentando} onChange={set('amamentando')} /></Full>
        <Full><SN label="Alérgico(a)?" value={data.alergico} onChange={set('alergico')}>
          <Field label="Qual(is)?" htmlFor="alQ"><Input id="alQ" value={data.alergiaQual} onChange={setStr('alergiaQual')} /></Field>
        </SN></Full>
        <Full><SN label="Já foi operado(a)?" value={data.operado} onChange={set('operado')}>
          <Field label="Qual(is)?" htmlFor="opQ"><Input id="opQ" value={data.operadoQual} onChange={setStr('operadoQual')} /></Field>
        </SN></Full>
        <Full><SN label="Teve problemas com a cicatrização?" value={data.cicatrizacao} onChange={set('cicatrizacao')} /></Full>
        <Full><SN label="Teve problemas com a anestesia?" value={data.anestesia} onChange={set('anestesia')} /></Full>
        <Full><SN label="Teve problemas de hemorragia?" value={data.hemorragia} onChange={set('hemorragia')} /></Full>
        <Full><SN label="Já tomou anestesia local para tratamento odontológico?" value={data.anestesiaLocal} onChange={set('anestesiaLocal')} /></Full>
        <Full><SN label="Teve algum problema com o anestésico?" value={data.problemaAnestLocal} onChange={set('problemaAnestLocal')} /></Full>
        <Full><SN label="Pratica atividade física?" value={data.atividadeFisica} onChange={set('atividadeFisica')} /></Full>
      </Section>

      {/* ── Seção 5: Doenças Sistêmicas ── */}
      <Section title="Doenças Sistêmicas">
        {([
          ['cardiaco', 'Problemas Cardíacos'],
          ['renal', 'Problemas Renais'],
          ['gastrico', 'Problemas Gástricos'],
          ['respiratorio', 'Problemas Respiratórios'],
          ['alergicoDoen', 'Problemas Alérgicos'],
          ['articular', 'Articulares / Reumatismo'],
          ['diabetes', 'Diabetes'],
          ['hipertensao', 'Hipertensão Arterial'],
        ] as [keyof PData, string][]).map(([k, label]) => (
          <Full key={k}><SN label={label} value={data[k] as YN} onChange={set(k) as (v: 'Sim' | 'Não') => void} /></Full>
        ))}
      </Section>

      {/* ── Seção 6: Hábitos ── */}
      <Section title="Hábitos">
        {([
          ['onicofagia', 'Onicofagia (roer unhas)'],
          ['cigarro', 'Cigarro'],
          ['etilista', 'Etilista (álcool)'],
          ['cafe', 'Tomar café'],
          ['chuparDedo', 'Chupar dedo'],
          ['bruxismo', 'Bruxismo (ranger dentes)'],
          ['apertar', 'Apertar dentes'],
          ['morderObjetos', 'Morder objetos'],
        ] as [keyof PData, string][]).map(([k, label]) => (
          <Full key={k}><SN label={label} value={data[k] as YN} onChange={set(k) as (v: 'Sim' | 'Não') => void} /></Full>
        ))}
        <Full>
          <Field label="Antecedentes familiares" htmlFor="antec">
            <Textarea id="antec" rows={2} value={data.antecedentes} onChange={setStr('antecedentes')} />
          </Field>
        </Full>
        <Full>
          <Field label="Outras observações importantes" htmlFor="outObs">
            <Textarea id="outObs" rows={2} value={data.outrasObs} onChange={setStr('outrasObs')} />
          </Field>
        </Full>
      </Section>

      {/* ── Seção 7: História Clínica Bucal ── */}
      <Section title="História Clínica Bucal">
        <Full><SN label="Sangramento gengival?" value={data.sangramento} onChange={set('sangramento')} /></Full>
        <Full><SN label="Já fez tratamento endodôntico?" value={data.endodontico} onChange={set('endodontico')} /></Full>
        <Full><SN label="Apresenta dor de dente?" value={data.dorDente} onChange={set('dorDente')} /></Full>
        <Full><SN label="Usuário de prótese?" value={data.protese} onChange={set('protese')} /></Full>
        <Full><SN label="Usuário de aparelho ortodôntico?" value={data.aparelho} onChange={set('aparelho')}>
          <Field label="Há quanto tempo?" htmlFor="apTempo">
            <Input id="apTempo" value={data.aparelhoTempo} onChange={setStr('aparelhoTempo')} placeholder="Ex: 2 anos" />
          </Field>
        </SN></Full>
        <Full><SN label="Realiza higiene bucal?" value={data.higiene} onChange={set('higiene')}>
          <div className={cn('flex flex-col gap-3')}>
            <CheckGroup
              label="Itens utilizados"
              options={['Escova', 'Pasta de dente', 'Fio dental', 'Palito', 'Enxaguante']}
              value={data.higieneItens}
              onChange={set('higieneItens')}
            />
            <Field label="Quantas vezes ao dia?" htmlFor="hVezes">
              <Input id="hVezes" type="number" value={data.higieneVezes} onChange={setStr('higieneVezes')} className="w-24" />
            </Field>
          </div>
        </SN></Full>
        <Full><SN label="Sente mau hálito?" value={data.mauHalito} onChange={set('mauHalito')} /></Full>
        <Full><SN label="Costuma escovar a língua?" value={data.escoveLingua} onChange={set('escoveLingua')} /></Full>
        <Full><SN label="Apresenta sensibilidade dentária?" value={data.sensibilidade} onChange={set('sensibilidade')}>
          <CheckGroup
            label="Tipo"
            options={['Temperatura', 'Doces']}
            value={data.sensibilidadeTipos}
            onChange={set('sensibilidadeTipos')}
          />
        </SN></Full>
        <Full><SN label="Respira pela boca?" value={data.respiraBoca} onChange={set('respiraBoca')} /></Full>
      </Section>

      {/* ── Seção 8: Exame Intrabucal ── */}
      <Section title="Exame Intrabucal" defaultOpen={false}>
        {([
          ['labios', 'Lábios'], ['gengiva', 'Gengiva'], ['palatoDuro', 'Palato duro'],
          ['palatoMole', 'Palato mole'], ['lingua', 'Língua'], ['assoalho', 'Assoalho bucal'],
        ] as [keyof PData, string][]).map(([k, label]) => (
          <Field key={k} label={label} htmlFor={k}>
            <Input id={k} value={data[k] as string} onChange={setStr(k)} placeholder="Normal" />
          </Field>
        ))}
      </Section>

      {/* ── Seção 9: Plano de Tratamento ── */}
      <Section title="Plano de Tratamento — Consentimento Esclarecido" defaultOpen={false}>
        <Full>
          <Field label="Opção 1" htmlFor="pl1">
            <Textarea id="pl1" rows={3} value={data.plano1} onChange={setStr('plano1')} />
          </Field>
        </Full>
        <Full>
          <Field label="Opção 2" htmlFor="pl2">
            <Textarea id="pl2" rows={3} value={data.plano2} onChange={setStr('plano2')} />
          </Field>
        </Full>
        <Full>
          <Field label="Opção escolhida / tempo de execução / informações adicionais" htmlFor="plE">
            <Textarea id="plE" rows={3} value={data.planoEscolhido} onChange={setStr('planoEscolhido')} />
          </Field>
        </Full>
      </Section>

      {/* ── Preview ── */}
      {previewUrl && (
        <div className="h-[70vh] w-full">
          <iframe src={previewUrl} title="Preview PDF" className="h-full w-full rounded-md border bg-white" />
        </div>
      )}

      {/* ── Sticky bottom bar ── */}
      <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-border/50 bg-background/90 px-6 py-3 backdrop-blur-md shadow-lg">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3">
          <span className={cn(
            'text-xs',
            !data.motivoConsulta.trim() ? 'text-muted-foreground' : 'text-primary font-medium',
          )}>
            {!data.motivoConsulta.trim() ? 'Preencha o motivo da consulta para salvar.' : 'Pronto para gerar o PDF.'}
          </span>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handlePreview} disabled={previewLoading}>
              <Eye className="h-4 w-4" />
              {previewLoading ? 'Gerando...' : 'Pré-visualizar'}
            </Button>
            <Button onClick={handleSave} disabled={saving || !data.motivoConsulta.trim()}>
              <Save className="h-4 w-4" />
              {saving ? 'Salvando...' : 'Salvar e baixar PDF'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
