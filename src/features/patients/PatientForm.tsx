import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { Patient } from '@/types';
import {
  emptyPatientValues,
  patientSchema,
  type PatientFormValues,
} from './patientSchema';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export interface PatientFormProps {
  initial?: Partial<Patient>;
  submitLabel?: string;
  onSubmit: (values: PatientFormValues) => Promise<void> | void;
  onCancel?: () => void;
}

function toDefaults(p?: Partial<Patient>): PatientFormValues {
  if (!p) return emptyPatientValues;
  return {
    full_name: p.full_name ?? '',
    cpf: p.cpf ?? '',
    rg: p.rg ?? '',
    birth_date: p.birth_date ?? '',
    gender: p.gender ?? '',
    email: p.email ?? '',
    phone: p.phone ?? '',
    address: {
      street: p.address?.street ?? '',
      number: p.address?.number ?? '',
      complement: p.address?.complement ?? '',
      district: p.address?.district ?? '',
      city: p.address?.city ?? '',
      state: p.address?.state ?? '',
      zip: p.address?.zip ?? '',
    },
    notes: p.notes ?? '',
  };
}

export function PatientForm({
  initial,
  submitLabel = 'Salvar',
  onSubmit,
  onCancel,
}: PatientFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<PatientFormValues>({
    resolver: zodResolver(patientSchema),
    defaultValues: toDefaults(initial),
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Dados pessoais</CardTitle>
          <CardDescription>Identificação do paciente</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <Field
            label="Nome completo"
            htmlFor="full_name"
            error={errors.full_name?.message}
            required
            className="md:col-span-2"
          >
            <Input id="full_name" {...register('full_name')} />
          </Field>
          <Field label="CPF" htmlFor="cpf" error={errors.cpf?.message}>
            <Input id="cpf" placeholder="000.000.000-00" {...register('cpf')} />
          </Field>
          <Field label="RG" htmlFor="rg" error={errors.rg?.message}>
            <Input id="rg" {...register('rg')} />
          </Field>
          <Field label="Data de nascimento" htmlFor="birth_date" error={errors.birth_date?.message}>
            <Input id="birth_date" type="date" {...register('birth_date')} />
          </Field>
          <Field label="Gênero" htmlFor="gender" error={errors.gender?.message}>
            <Select id="gender" {...register('gender')}>
              <option value="">Selecione…</option>
              <option value="F">Feminino</option>
              <option value="M">Masculino</option>
              <option value="OUTRO">Outro</option>
              <option value="NAO_INFORMAR">Prefiro não informar</option>
            </Select>
          </Field>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Contato</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <Field label="E-mail" htmlFor="email" error={errors.email?.message}>
            <Input id="email" type="email" {...register('email')} />
          </Field>
          <Field label="Telefone" htmlFor="phone" error={errors.phone?.message}>
            <Input id="phone" placeholder="(00) 00000-0000" {...register('phone')} />
          </Field>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Endereço</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-6">
          <Field label="CEP" htmlFor="zip" className="md:col-span-2">
            <Input id="zip" {...register('address.zip')} />
          </Field>
          <Field label="Rua" htmlFor="street" className="md:col-span-4">
            <Input id="street" {...register('address.street')} />
          </Field>
          <Field label="Número" htmlFor="number" className="md:col-span-1">
            <Input id="number" {...register('address.number')} />
          </Field>
          <Field label="Complemento" htmlFor="complement" className="md:col-span-3">
            <Input id="complement" {...register('address.complement')} />
          </Field>
          <Field label="Bairro" htmlFor="district" className="md:col-span-2">
            <Input id="district" {...register('address.district')} />
          </Field>
          <Field label="Cidade" htmlFor="city" className="md:col-span-4">
            <Input id="city" {...register('address.city')} />
          </Field>
          <Field label="UF" htmlFor="state" className="md:col-span-2">
            <Input id="state" maxLength={2} {...register('address.state')} />
          </Field>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Observações</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea rows={4} {...register('notes')} />
        </CardContent>
      </Card>

      <div className="flex justify-end gap-3">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
            Cancelar
          </Button>
        )}
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Salvando...' : submitLabel}
        </Button>
      </div>
    </form>
  );
}
