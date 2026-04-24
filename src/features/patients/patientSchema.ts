import { z } from 'zod';
import type { Patient } from '@/types';

export const patientSchema = z.object({
  full_name: z.string().min(3, 'Informe o nome completo'),
  cpf: z.string(),
  rg: z.string(),
  birth_date: z.string(),
  gender: z.string(),
  email: z
    .string()
    .refine(
      (v) => v === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
      'E-mail inválido',
    ),
  phone: z.string(),
  address: z.object({
    street: z.string(),
    number: z.string(),
    complement: z.string(),
    district: z.string(),
    city: z.string(),
    state: z.string(),
    zip: z.string(),
  }),
  notes: z.string(),
});

export type PatientFormValues = z.infer<typeof patientSchema>;

export const emptyPatientValues: PatientFormValues = {
  full_name: '',
  cpf: '',
  rg: '',
  birth_date: '',
  gender: '',
  email: '',
  phone: '',
  address: {
    street: '',
    number: '',
    complement: '',
    district: '',
    city: '',
    state: '',
    zip: '',
  },
  notes: '',
};

const emptyToNull = (v: string) => (v.trim() !== '' ? v : null);

/** Converte valores do formulário para o payload persistido. */
export function toPatientPayload(values: PatientFormValues) {
  const addr = values.address;
  const hasAddr = Object.values(addr).some((v) => v.trim() !== '');
  return {
    full_name: values.full_name,
    cpf: emptyToNull(values.cpf),
    rg: emptyToNull(values.rg),
    birth_date: emptyToNull(values.birth_date),
    gender: emptyToNull(values.gender),
    email: emptyToNull(values.email),
    phone: emptyToNull(values.phone),
    address: hasAddr ? addr : null,
    notes: emptyToNull(values.notes),
  } satisfies Partial<Patient>;
}
