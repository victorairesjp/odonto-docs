import { Button } from '@/components/ui/button';

export function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-4xl flex-col items-center justify-center gap-6 p-8">
      <h1 className="text-3xl font-semibold tracking-tight">
        Prontuário Odonto
      </h1>
      <p className="text-muted-foreground text-center">
        Estrutura inicial pronta. Próximo passo: telas.
      </p>
      <Button>Começar</Button>
    </main>
  );
}
