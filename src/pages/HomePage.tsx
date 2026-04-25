import { Link } from 'react-router-dom';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export function HomePage() {
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Início</h1>
        <p className="text-muted-foreground text-sm">
          Visão geral do consultório.
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Pacientes</CardTitle>
            <CardDescription>Cadastre e gerencie pacientes.</CardDescription>
          </CardHeader>
          <CardContent>
            <Link
              to="/pacientes"
              className="bg-primary text-primary-foreground inline-flex h-10 items-center rounded-md px-4 text-sm font-medium hover:opacity-90"
            >
              Acessar
            </Link>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Documentos</CardTitle>
            <CardDescription>Gere e gerencie documentos dos pacientes.</CardDescription>
          </CardHeader>
          <CardContent>
            <Link
              to="/documentos"
              className="bg-primary text-primary-foreground inline-flex h-10 items-center rounded-md px-4 text-sm font-medium hover:opacity-90"
            >
              Acessar
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
