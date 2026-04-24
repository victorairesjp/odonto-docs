import { useEffect, useMemo, useState } from 'react';
import { Eye, Save } from 'lucide-react';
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
import { buildDocumentPrefill } from './prefill';

export interface DocumentGeneratorProps {
  template: DocumentTemplate;
  patient: Patient;
  dentist: Dentist | null;
  submitting?: boolean;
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
  const commonProps = {
    id: `var-${v.key}`,
    value,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      onChange(e.target.value),
  };

  return (
    <Field
      label={v.label}
      htmlFor={commonProps.id}
      required={v.required}
      hint={v.description}
    >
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
      ) : value.length > 60 || v.key.endsWith('_TEXT') || isLongTextKey(v.key) ? (
        <Textarea rows={4} {...commonProps} />
      ) : (
        <Input {...commonProps} />
      )}
    </Field>
  );
}

const LONG_TEXT_KEYS = [
  'QUESTIONARIO_SAUDE',
  'HABITOS',
  'ANTECEDENTES_FAMILIARES',
  'OBSERVACOES_CLINICAS',
  'HISTORIA_BUCAL',
  'ULTIMA_VISITA',
  'MOTIVO_CONSULTA',
  'EXPECTATIVA',
  'PLANO_OPCAO1',
  'PLANO_OPCAO2',
  'PLANO_ESCOLHIDO',
  'EVOLUCAO',
  'ORCAMENTO',
];

function isLongTextKey(key: string) {
  return LONG_TEXT_KEYS.includes(key);
}

export function DocumentGenerator({
  template,
  patient,
  dentist,
  submitting,
  onSave,
}: DocumentGeneratorProps) {
  const schema = template.variables;

  const [values, setValues] = useState<Record<string, string>>(() =>
    buildDocumentPrefill(patient, dentist, schema),
  );
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);

  useEffect(() => {
    setValues(buildDocumentPrefill(patient, dentist, schema));
  }, [patient, dentist, schema]);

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

  const buildBlob = async () => {
    const result = await documentGenerator.generate({
      template,
      data: values,
    });
    return result;
  };

  const handlePreview = async () => {
    setPreviewLoading(true);
    try {
      const { pdfBlob } = await buildBlob();
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(URL.createObjectURL(pdfBlob));
    } catch (e) {
      if (e instanceof DocumentGeneratorError) {
        toast.error(
          `Preencha as variáveis obrigatórias: ${e.missing.join(', ')}`,
        );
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
        toast.error(
          `Preencha as variáveis obrigatórias: ${e.missing.join(', ')}`,
        );
      } else {
        toast.error((e as Error).message);
      }
    }
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="flex flex-col gap-4">
        <Card>
          <CardHeader>
            <CardTitle>{template.title}</CardTitle>
            <CardDescription>
              Preencha as variáveis. Campos obrigatórios estão marcados.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            {schema.map((v) => (
              <VariableField
                key={v.key}
                v={v}
                value={values[v.key] ?? ''}
                onChange={(next) => updateVar(v.key, next)}
              />
            ))}
          </CardContent>
        </Card>

        <div className="sticky bottom-0 flex items-center justify-between gap-3 rounded-md border bg-card p-3 shadow-sm">
          <span className="text-muted-foreground text-xs">
            {missing.length === 0
              ? 'Todas as variáveis obrigatórias preenchidas.'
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
