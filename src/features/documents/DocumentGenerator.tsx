import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, ChevronRight, Eye, Save } from 'lucide-react';
import { toast } from 'sonner';
import type {
  Dentist,
  DocumentTemplate,
  Patient,
  TemplateVariable,
} from '@/types';
import {
  DocumentGeneratorError,
  TemplateInterpolator,
  documentGenerator,
} from '@/services/document';
import type { TemplateSection } from '@/features/templates';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select } from '@/components/ui/select';
import { Field } from '@/components/ui/field';
import { Card, CardContent } from '@/components/ui/card';
import { buildDocumentPrefill } from './prefill';
import { maskCpf, maskPhone, maskCep } from '@/utils/format';

export interface DocumentGeneratorProps {
  template: DocumentTemplate;
  patient: Patient;
  dentist: Dentist | null;
  submitting?: boolean;
  sections?: TemplateSection[];
  onSave: (payload: {
    renderedBody: string;
    dataSnapshot: Record<string, string>;
    pdfBlob: Blob;
  }) => Promise<void> | void;
}

function VariableField({
  v,
  value,
  onChange,
}: {
  v: TemplateVariable;
  value: string;
  onChange: (next: string) => void;
}) {
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => {
    let val = e.target.value;
    if (v.type === 'cpf') val = maskCpf(val);
    else if (v.type === 'phone') val = maskPhone(val);
    else if (v.type === 'cep') val = maskCep(val);
    onChange(val);
  };

  const commonProps = { id: `var-${v.key}`, value, onChange: handleChange };

  return (
    <Field label={v.label} htmlFor={commonProps.id} required={v.required} hint={v.description}>
      {v.type === 'date' ? (
        <Input type="date" {...commonProps} />
      ) : v.type === 'number' ? (
        <Input type="number" {...commonProps} />
      ) : v.type === 'boolean' ? (
        <Select {...commonProps}>
          <option value="">—</option>
          <option value="Sim">Sim</option>
          <option value="Não">Não</option>
        </Select>
      ) : isLongKey(v) ? (
        <Textarea rows={4} {...commonProps} />
      ) : (
        <Input
          {...commonProps}
          inputMode={
            v.type === 'cpf' || v.type === 'phone' || v.type === 'cep'
              ? 'numeric'
              : undefined
          }
        />
      )}
    </Field>
  );
}

function isLongKey(v: TemplateVariable) {
  if (v.type === 'string' && v.key.match(
    /QUESTIONARIO|HABITOS|ANTECEDENTES|OBSERVACOES|HISTORIA|MOTIVO|EXPECTATIVA|EVOLUCAO|ORCAMENTO|PLANO|ULTIMA|_TEXT$/,
  )) return true;
  return false;
}

function SectionBlock({
  title,
  variables,
  values,
  onChange,
  defaultOpen = true,
}: {
  title: string;
  variables: TemplateVariable[];
  values: Record<string, string>;
  onChange: (key: string, val: string) => void;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const hasRequired = variables.some((v) => v.required);

  return (
    <Card>
      <button
        type="button"
        className="flex w-full items-center justify-between px-6 py-4 text-left"
        onClick={() => setOpen((v) => !v)}
      >
        <span className="flex items-center gap-2 font-semibold">
          {title}
          {hasRequired && (
            <span className="bg-primary/10 text-primary rounded-full px-2 py-0.5 text-xs font-normal">
              campos obrigatórios
            </span>
          )}
        </span>
        {open ? (
          <ChevronDown className="text-muted-foreground h-4 w-4" />
        ) : (
          <ChevronRight className="text-muted-foreground h-4 w-4" />
        )}
      </button>
      {open && (
        <CardContent className="grid gap-4 pt-0 md:grid-cols-2">
          {variables.map((v) => (
            <div key={v.key} className={isLongKey(v) ? 'md:col-span-2' : ''}>
              <VariableField
                v={v}
                value={values[v.key] ?? ''}
                onChange={(next) => onChange(v.key, next)}
              />
            </div>
          ))}
        </CardContent>
      )}
    </Card>
  );
}

export function DocumentGenerator({
  template,
  patient,
  dentist,
  submitting,
  sections,
  onSave,
}: DocumentGeneratorProps) {
  const schema = template.variables;
  const [values, setValues] = useState<Record<string, string>>(() =>
    buildDocumentPrefill(patient, dentist, schema),
  );
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    setValues(buildDocumentPrefill(patient, dentist, schema));
  }, [patient.id, dentist?.id]);

  useEffect(
    () => () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    },
    [previewUrl],
  );

  const { missing } = useMemo(() => {
    const out = TemplateInterpolator.interpolate(template.body, values, schema);
    return { missing: out.missingRequired };
  }, [template.body, values, schema]);

  const updateVar = (key: string, next: string) =>
    setValues((prev) => ({ ...prev, [key]: next }));

  const buildBlob = async () =>
    documentGenerator.generate({ template, data: values });

  const handlePreview = async () => {
    setPreviewLoading(true);
    try {
      const { pdfBlob } = await buildBlob();
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(URL.createObjectURL(pdfBlob));
    } catch (e) {
      if (e instanceof DocumentGeneratorError) {
        toast.error(`Preencha os campos obrigatórios: ${e.missing.join(', ')}`);
      } else {
        toast.error((e as Error).message);
      }
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      const { renderedBody, pdfBlob } = await buildBlob();
      await onSave({ renderedBody, dataSnapshot: values, pdfBlob });
    } catch (e) {
      if (e instanceof DocumentGeneratorError) {
        toast.error(`Preencha os campos obrigatórios: ${e.missing.join(', ')}`);
      } else {
        toast.error((e as Error).message);
      }
    }
  };

  // Organiza variáveis em seções (se passadas) ou bloco único
  const sectionBlocks = useMemo(() => {
    if (!sections || sections.length === 0) {
      return [{ title: template.title, variables: schema, defaultOpen: true }];
    }
    const keyIndex = new Map(schema.map((v) => [v.key, v]));
    const seen = new Set<string>();
    const blocks = sections.map((s) => {
      const variables = s.keys.flatMap((k) => {
        const v = keyIndex.get(k);
        if (!v) return [];
        seen.add(k);
        return [v];
      });
      return { title: s.title, variables, defaultOpen: variables.some((v) => v.required) };
    });
    // Variáveis não cobertas por nenhuma seção vão ao final
    const rest = schema.filter((v) => !seen.has(v.key));
    if (rest.length > 0) {
      blocks.push({ title: 'Outros', variables: rest, defaultOpen: false });
    }
    return blocks;
  }, [sections, schema, template.title]);

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="flex flex-col gap-4">
        {sectionBlocks.map((block) =>
          block.variables.length === 0 ? null : (
            <SectionBlock
              key={block.title}
              title={block.title}
              variables={block.variables}
              values={values}
              onChange={updateVar}
              defaultOpen={block.defaultOpen}
            />
          ),
        )}

        <div className="sticky bottom-0 flex items-center justify-between gap-3 rounded-md border bg-card p-3 shadow-sm">
          <span className="text-muted-foreground text-xs">
            {missing.length === 0
              ? 'Todos os campos obrigatórios preenchidos.'
              : `Faltam: ${missing.join(', ')}`}
          </span>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={handlePreview}
              disabled={previewLoading}
            >
              <Eye className="mr-1.5 h-4 w-4" />
              {previewLoading ? 'Gerando...' : 'Pré-visualizar'}
            </Button>
            <Button
              type="button"
              onClick={handleSave}
              disabled={submitting || missing.length > 0}
            >
              <Save className="mr-1.5 h-4 w-4" />
              {submitting ? 'Salvando...' : 'Salvar rascunho'}
            </Button>
          </div>
        </div>
      </div>

      <div className="sticky top-20 h-[calc(100vh-6rem)]">
        {previewUrl ? (
          <iframe
            title="Preview do documento"
            src={previewUrl}
            className="h-full w-full rounded-md border bg-white"
          />
        ) : (
          <div className="text-muted-foreground flex h-full items-center justify-center rounded-md border bg-muted/30 text-sm">
            Clique em "Pré-visualizar" para ver o PDF aqui.
          </div>
        )}
      </div>
    </div>
  );
}
