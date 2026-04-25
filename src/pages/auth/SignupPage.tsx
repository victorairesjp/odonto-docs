import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Stethoscope } from 'lucide-react';
import { useAuth } from '@/features/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Field } from '@/components/ui/field';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

const schema = z.object({
  fullName: z.string().min(3, 'Informe seu nome completo'),
  croNumber: z.string().min(1, 'Informe o CRO'),
  croState: z
    .string()
    .length(2, 'UF com 2 letras')
    .transform((v) => v.toUpperCase()),
  email: z.string().email('E-mail inválido'),
  password: z.string().min(6, 'Mínimo 6 caracteres'),
});

type FormData = z.infer<typeof schema>;

export function SignupPage() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    setSubmitting(true);
    try {
      await signUp(data);
      toast.success('Conta criada. Verifique seu e-mail se a confirmação estiver ativa.');
      navigate('/pacientes', { replace: true });
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-6">
      <div className="flex w-full max-w-md flex-col gap-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-foreground shadow-md">
            <Stethoscope className="h-6 w-6 text-background" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">Prontuário Odonto</h1>
            <p className="text-sm text-muted-foreground">Gestão de consultório odontológico</p>
          </div>
        </div>
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Criar conta</CardTitle>
          <CardDescription>Cadastre-se como dentista</CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit(onSubmit)}>
          <CardContent className="flex flex-col gap-4">
            <Field label="Nome completo" htmlFor="fullName" error={errors.fullName?.message} required>
              <Input id="fullName" autoComplete="name" {...register('fullName')} />
            </Field>
            <div className="grid grid-cols-[1fr_90px] gap-3">
              <Field label="CRO" htmlFor="croNumber" error={errors.croNumber?.message} required>
                <Input id="croNumber" {...register('croNumber')} />
              </Field>
              <Field label="UF" htmlFor="croState" error={errors.croState?.message} required>
                <Input id="croState" maxLength={2} {...register('croState')} />
              </Field>
            </div>
            <Field label="E-mail" htmlFor="email" error={errors.email?.message} required>
              <Input id="email" type="email" autoComplete="email" {...register('email')} />
            </Field>
            <Field label="Senha" htmlFor="password" error={errors.password?.message} required>
              <Input
                id="password"
                type="password"
                autoComplete="new-password"
                {...register('password')}
              />
            </Field>
          </CardContent>
          <CardFooter className="flex flex-col gap-3">
            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? 'Criando...' : 'Criar conta'}
            </Button>
            <p className="text-muted-foreground text-sm">
              Já tem conta?{' '}
              <Link to="/login" className="text-primary underline-offset-4 hover:underline">
                Entrar
              </Link>
            </p>
          </CardFooter>
        </form>
      </Card>
      </div>
    </main>
  );
}
