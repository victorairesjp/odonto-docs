import { useEffect, useMemo, useState } from 'react';
import { Plus, Trash2, Wand2 } from 'lucide-react';
import type {
  DocumentKind,
  DocumentTemplate,
  PdfOptions,
  TemplateVariable,
  TemplateVariableType,
} from '@/types';
import { TemplateInterpolator } from '@/services/document';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select } from '@/components/ui/select';
import { Field } from '@/components/ui/field';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  DOCUMENT_KINDS,
  DOCUMENT_KIND_LABEL,
  VARIABLE_TYPES,
  VARIABLE_TYPE_LABEL,
  inferVariableType,
  keyToLabel,
} from './templateConstants';

export interface TemplateFormValues {
  title: string;
  kind: DocumentKind;
  description: string;
  body: string;
  variables: TemplateVariable[];
  pdf_options: PdfOptions;
}

export interface TemplateFormProps {
  initial?: Partial<DocumentTemplate>;
  submitLabel?: string;
  onSubmit: (values: TemplateFormValues) => Promise<void> | void;
  onCancel?: () => void;
}

const DEFAULT_VALUES: TemplateFormValues = {
  title: '',
  kind: 'PRONTUARIO',
  description: '',
  body: '',
  variables: [],
  pdf_options: { pageSize: 'A4', fontSize: 11 },
};

function toInitial(p?: Partial<DocumentTemplate>): TemplateFormValues {
  if (!p) return DEFAULT_VALUES;
  return {
    title: p.title ?? '',
    kind: p.kind ?? 'PRONTUARIO',
    description: p.description ?? '',
    body: p.body ?? '',
    variables: p.variables ?? [],
    pdf_options: {
      pageSize: p.pdf_options?.pageSize ?? 'A4',
      fontSize: p.pdf_options?.fontSize ?? 11,
      headerText: p.pdf_options?.headerText ?? '',
      footerText: p.pdf_options?.footerText ?? '',
    },
  };
}

export function TemplateForm({
  initial,
  submitLabel = 'Salvar',
  onSubmit,
  onCancel,
}: TemplateFormProps) {
  const [values, setValues] = useState<TemplateFormValues>(() =>
    toInitial(initial),
  );
  const [submitting, setSubmitting] = useState(false);
  const [titleError, setTitleError] = useState<string | null>(null);
  const [bodyError, setBodyError] = useState<string | null>(null);

  useEffect(() => {
    setValues(toInitial(initial));
  }, [initial]);

  const detectedKeys = useMemo(
    () => TemplateInterpolator.extractKeys(values.body),
    [values.body],
  );

  const unmapped = useMemo(
    () => detectedKeys.filter((k) => !values.variables.some((v) => v.key === k)),
    [detectedKeys, values.variables],
  );

  const orphans = useMemo(
    () =>
      values.variables.filter((v) => !detectedKeys.includes(v.key)).map((v) => v.key),
    [values.variables, detectedKeys],
  );

  const updateVar = (idx: number, patch: Partial<TemplateVariable>) => {
    setValues((prev) => ({
      ...prev,
      variables: prev.variables.map((v, i) => (i === idx ? { ...v, ...patch } : v)),
    }));
  };

  const removeVar = (idx: number) => {
    setValues((prev) => ({
      ...prev,
      variables: prev.variables.filter((_, i) => i !== idx),
    }));
  };

  const addVar = (key: string) => {
    setValues((prev) => ({
      ...prev,
      variables: [
        ...prev.variables,
        {
          key,
          label: keyToLabel(key),
          type: inferVariableType(key),
          required: true,
        },
      ],
    }));
  };

  const syncFromBody = () => {
    const next = [...values.variables];
    for (const key of unmapped) {
      next.push({
        key,
        label: keyToLabel(key),
        type: inferVariableType(key),
        required: true,
      });
    }
    // remove órfãos
    const filtered = next.filter((v) => detectedKeys.includes(v.key));
    setValues((prev) => ({ ...prev, variables: filtered }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    let valid = true;
    if (values.title.trim().length < 3) {
      setTitleError('Informe um título (mínimo 3 caracteres)');
      valid = false;
    } else {
      setTitleError(null);
    }
    if (values.body.trim().length < 10) {
      setBodyError('Corpo do template não pode estar vazio');
      valid = false;
    } else {
      setBodyError(null);
    }
    if (!valid) return;
    setSubmitting(true);
    try {
      await onSubmit(values);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Identificação</CardTitle>
          <CardDescription>Tipo e título do template</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-[1fr_220px]">
          <Field label="Título" htmlFor="title" error={titleError ?? undefined} required>
            <Input
              id="title"
              value={values.title}
              onChange={(e) => setValues((v) => ({ ...v, title: e.target.value }))}
            />
          </Field>
          <Field label="Tipo" htmlFor="kind" required>
            <Select
              id="kind"
              value={values.kind}
              onChange={(e) =>
                setValues((v) => ({ ...v, kind: e.target.value as DocumentKind }))
              }
            >
              {DOCUMENT_KINDS.map((k) => (
                <option key={k} value={k}>
                  {DOCUMENT_KIND_LABEL[k]}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Descrição" htmlFor="description" className="md:col-span-2">
            <Input
              id="description"
              value={values.description}
              onChange={(e) =>
                setValues((v) => ({ ...v, description: e.target.value }))
              }
              placeholder="Breve descrição do uso deste template"
            />
          </Field>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Corpo do template</CardTitle>
          <CardDescription>
            Use <code className="bg-muted rounded px-1">{'{{CHAVE}}'}</code> para variáveis interpoladas.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          <Textarea
            rows={14}
            className="font-mono text-sm"
            value={values.body}
            onChange={(e) => setValues((v) => ({ ...v, body: e.target.value }))}
            placeholder={'Ex: Eu, {{NOME_PACIENTE}}, portador do CPF {{CPF_PACIENTE}}, declaro...'}
          />
          {bodyError && (
            <span className="text-destructive text-xs">{bodyError}</span>
          )}
          <span className="text-muted-foreground text-xs">
            {detectedKeys.length} variável(is) detectada(s) no corpo.
          </span>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Variáveis</CardTitle>
            <CardDescription>
              Configure rótulo, tipo e obrigatoriedade.
            </CardDescription>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={syncFromBody}
            disabled={unmapped.length === 0 && orphans.length === 0}
          >
            <Wand2 className="mr-1.5 h-4 w-4" />
            Sincronizar do corpo
          </Button>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {values.variables.length === 0 && (
            <p className="text-muted-foreground text-sm">
              Nenhuma variável configurada ainda.
            </p>
          )}
          {values.variables.map((v, idx) => {
            const orphan = !detectedKeys.includes(v.key);
            return (
              <div
                key={v.key}
                className="grid gap-2 rounded-md border p-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_140px_110px_40px] md:items-end"
              >
                <Field label="Chave" htmlFor={`k-${idx}`}>
                  <Input
                    id={`k-${idx}`}
                    value={v.key}
                    onChange={(e) => updateVar(idx, { key: e.target.value.toUpperCase() })}
                    className={orphan ? 'border-destructive' : ''}
                  />
                </Field>
                <Field label="Rótulo" htmlFor={`l-${idx}`}>
                  <Input
                    id={`l-${idx}`}
                    value={v.label}
                    onChange={(e) => updateVar(idx, { label: e.target.value })}
                  />
                </Field>
                <Field label="Tipo" htmlFor={`t-${idx}`}>
                  <Select
                    id={`t-${idx}`}
                    value={v.type}
                    onChange={(e) =>
                      updateVar(idx, {
                        type: e.target.value as TemplateVariableType,
                      })
                    }
                  >
                    {VARIABLE_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {VARIABLE_TYPE_LABEL[t]}
                      </option>
                    ))}
                  </Select>
                </Field>
                <label className="mb-2 flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={v.required}
                    onChange={(e) => updateVar(idx, { required: e.target.checked })}
                  />
                  Obrigatória
                </label>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => removeVar(idx)}
                  title="Remover variável"
                >
                  <Trash2 className="text-destructive h-4 w-4" />
                </Button>
              </div>
            );
          })}

          {unmapped.length > 0 && (
            <div className="bg-muted/50 rounded-md p-3">
              <p className="mb-2 text-sm font-medium">
                Detectadas no corpo mas não configuradas:
              </p>
              <div className="flex flex-wrap gap-2">
                {unmapped.map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => addVar(k)}
                    className="bg-background hover:bg-accent inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs"
                  >
                    <Plus className="h-3 w-3" />
                    {k}
                  </button>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Opções de PDF</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <Field label="Tamanho da página" htmlFor="pageSize">
            <Select
              id="pageSize"
              value={values.pdf_options.pageSize ?? 'A4'}
              onChange={(e) =>
                setValues((v) => ({
                  ...v,
                  pdf_options: {
                    ...v.pdf_options,
                    pageSize: e.target.value as PdfOptions['pageSize'],
                  },
                }))
              }
            >
              <option value="A4">A4</option>
              <option value="LETTER">Letter</option>
              <option value="LEGAL">Legal</option>
            </Select>
          </Field>
          <Field label="Tamanho da fonte" htmlFor="fontSize">
            <Input
              id="fontSize"
              type="number"
              min={8}
              max={20}
              value={values.pdf_options.fontSize ?? 11}
              onChange={(e) =>
                setValues((v) => ({
                  ...v,
                  pdf_options: {
                    ...v.pdf_options,
                    fontSize: Number(e.target.value) || 11,
                  },
                }))
              }
            />
          </Field>
          <Field label="Cabeçalho" htmlFor="headerText" className="md:col-span-2">
            <Input
              id="headerText"
              value={values.pdf_options.headerText ?? ''}
              onChange={(e) =>
                setValues((v) => ({
                  ...v,
                  pdf_options: { ...v.pdf_options, headerText: e.target.value },
                }))
              }
              placeholder="Texto exibido no topo do PDF"
            />
          </Field>
          <Field label="Rodapé" htmlFor="footerText" className="md:col-span-2">
            <Input
              id="footerText"
              value={values.pdf_options.footerText ?? ''}
              onChange={(e) =>
                setValues((v) => ({
                  ...v,
                  pdf_options: { ...v.pdf_options, footerText: e.target.value },
                }))
              }
              placeholder="Texto exibido no rodapé (número da página será anexado)"
            />
          </Field>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-3">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel} disabled={submitting}>
            Cancelar
          </Button>
        )}
        <Button type="submit" disabled={submitting}>
          {submitting ? 'Salvando...' : submitLabel}
        </Button>
      </div>
    </form>
  );
}
