import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { ArrowLeft } from 'lucide-react';
import {
  PatientForm,
  toPatientPayload,
  type PatientFormValues,
} from '@/features/patients';
import { patientsRepository } from '@/services/repositories';
import { useAuth } from '@/features/auth';
import { Button } from '@/components/ui/button';
import type { Patient } from '@/types';

export function PatientCreatePage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (values: PatientFormValues) => {
    if (!user) return;
    try {
      const payload = {
        dentist_id: user.id,
        ...toPatientPayload(values),
      } as Omit<Patient, 'id' | 'created_at' | 'updated_at'>;
      const created = await patientsRepository.create(payload);
      toast.success('Paciente cadastrado');
      navigate(`/pacientes/${created.id}`, { replace: true });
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
          <h1 className="text-2xl font-semibold tracking-tight">Novo paciente</h1>
          <p className="text-muted-foreground text-sm">Preencha os dados do paciente</p>
        </div>
      </div>
      <PatientForm
        submitLabel="Cadastrar"
        onSubmit={handleSubmit}
        onCancel={() => navigate('/pacientes')}
      />
    </div>
  );
}
