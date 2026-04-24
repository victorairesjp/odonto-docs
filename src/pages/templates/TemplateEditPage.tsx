import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { ArrowLeft } from 'lucide-react';
import {
  TemplateForm,
  useTemplate,
  type TemplateFormValues,
} from '@/features/templates';
import { templatesRepository } from '@/services/repositories';
import { Button } from '@/components/ui/button';

export function TemplateEditPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { template, loading, error } = useTemplate(id);

  const handleSubmit = async (values: TemplateFormValues) => {
    if (!id || !template) return;
    try {
      await templatesRepository.update(id, {
        kind: values.kind,
        title: values.title,
        description: values.description || null,
        body: values.body,
        variables: values.variables,
        pdf_options: values.pdf_options,
        version: template.version + 1,
      });
      toast.success('Template atualizado');
      navigate('/templates');
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  if (loading) {
    return (
      <div className="text-muted-foreground mx-auto max-w-4xl text-sm">
        Carregando...
      </div>
    );
  }

  if (error || !template) {
    return (
      <div className="mx-auto max-w-4xl">
        <p className="text-destructive text-sm">
          {error?.message ?? 'Template não encontrado.'}
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{template.title}</h1>
          <p className="text-muted-foreground text-sm">
            Editar template · versão atual {template.version}
          </p>
        </div>
      </div>
      <TemplateForm
        initial={template}
        submitLabel="Salvar alterações"
        onSubmit={handleSubmit}
        onCancel={() => navigate('/templates')}
      />
    </div>
  );
}
