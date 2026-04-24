import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { ArrowLeft } from 'lucide-react';
import {
  TemplateForm,
  type TemplateFormValues,
} from '@/features/templates';
import { templatesRepository } from '@/services/repositories';
import { useAuth } from '@/features/auth';
import { Button } from '@/components/ui/button';
import type { DocumentTemplate } from '@/types';

export function TemplateCreatePage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (values: TemplateFormValues) => {
    if (!user) return;
    try {
      const payload = {
        dentist_id: user.id,
        kind: values.kind,
        title: values.title,
        description: values.description || null,
        body: values.body,
        variables: values.variables,
        pdf_options: values.pdf_options,
        version: 1,
        is_active: true,
      } as Omit<DocumentTemplate, 'id' | 'created_at' | 'updated_at'>;
      await templatesRepository.create(payload);
      toast.success('Template criado');
      navigate('/templates');
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Novo template</h1>
          <p className="text-muted-foreground text-sm">
            Modele um texto base reutilizável para geração de documentos.
          </p>
        </div>
      </div>
      <TemplateForm
        submitLabel="Criar template"
        onSubmit={handleSubmit}
        onCancel={() => navigate('/templates')}
      />
    </div>
  );
}
