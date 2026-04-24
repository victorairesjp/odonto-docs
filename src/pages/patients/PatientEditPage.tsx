import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { ArrowLeft } from 'lucide-react';
import {
  PatientForm,
  toPatientPayload,
  usePatient,
  type PatientFormValues,
} from '@/features/patients';
import { patientsRepository } from '@/services/repositories';
import { Button } from '@/components/ui/button';

export function PatientEditPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { patient, loading, error } = usePatient(id);

  const handleSubmit = async (values: PatientFormValues) => {
    if (!id) return;
    try {
      await patientsRepository.update(id, toPatientPayload(values));
      toast.success('Paciente atualizado');
      navigate('/pacientes');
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

  if (error || !patient) {
    return (
      <div className="mx-auto max-w-4xl">
        <p className="text-destructive text-sm">
          {error?.message ?? 'Paciente não encontrado.'}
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
          <h1 className="text-2xl font-semibold tracking-tight">{patient.full_name}</h1>
          <p className="text-muted-foreground text-sm">Editar dados do paciente</p>
        </div>
      </div>
      <PatientForm
        initial={patient}
        submitLabel="Salvar alterações"
        onSubmit={handleSubmit}
        onCancel={() => navigate('/pacientes')}
      />
    </div>
  );
}
