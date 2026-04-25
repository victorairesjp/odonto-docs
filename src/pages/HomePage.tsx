import { Link } from 'react-router-dom';
import { ClipboardList, FileText, LayoutTemplate, Plus, Users } from 'lucide-react';
import { usePatients } from '@/features/patients';
import { useGeneratedDocuments } from '@/features/documents';
import { useTemplates } from '@/features/templates';
import { useDentistProfile } from '@/features/auth';
import { Card, CardContent } from '@/components/ui/card';

const quickLinks = [
  {
    to: '/pacientes/novo',
    icon: Users,
    label: 'Novo paciente',
    description: 'Cadastrar um novo paciente',
    iconBg: 'bg-emerald-100 text-emerald-700',
  },
  {
    to: '/documentos/novo',
    icon: FileText,
    label: 'Novo documento',
    description: 'Gerar documento ou prontuário',
    iconBg: 'bg-sky-100 text-sky-700',
  },
  {
    to: '/templates',
    icon: LayoutTemplate,
    label: 'Templates',
    description: 'Gerenciar modelos de documentos',
    iconBg: 'bg-violet-100 text-violet-700',
  },
];

export function HomePage() {
  const { patients } = usePatients();
  const { docs } = useGeneratedDocuments();
  const { templates } = useTemplates();
  const { dentist } = useDentistProfile();

  const stats = [
    { label: 'Pacientes', value: patients.length, icon: Users, to: '/pacientes' },
    { label: 'Documentos', value: docs.length, icon: FileText, to: '/documentos' },
    { label: 'Templates', value: templates.length, icon: LayoutTemplate, to: '/templates' },
    {
      label: 'Prontuários',
      value: docs.filter((d) => d.kind === 'PRONTUARIO').length,
      icon: ClipboardList,
      to: '/documentos',
    },
  ];

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-8">
      {/* Welcome */}
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            {dentist?.full_name
              ? `Olá, Dr(a). ${dentist.full_name.split(' ')[0]} 👋`
              : 'Início'}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">Visão geral do consultório.</p>
        </div>
        <Link
          to="/pacientes/novo"
          className="hidden items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground shadow-sm transition-opacity hover:opacity-85 sm:inline-flex"
        >
          <Plus className="h-4 w-4" />
          Novo paciente
        </Link>
      </div>

      {/* Stats */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, to }) => (
          <Link
            key={label}
            to={to}
            className="group rounded-2xl bg-card p-5 shadow-sm transition-all hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-muted-foreground">{label}</p>
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted transition-colors group-hover:bg-foreground/10">
                <Icon className="h-4 w-4 text-muted-foreground" />
              </div>
            </div>
            <p className="mt-4 text-3xl font-bold tracking-tight">{value}</p>
          </Link>
        ))}
      </div>

      {/* Quick actions */}
      <div>
        <h2 className="mb-3 text-sm font-semibold text-muted-foreground uppercase tracking-wide">
          Ações rápidas
        </h2>
        <div className="grid gap-3 sm:grid-cols-3">
          {quickLinks.map(({ to, icon: Icon, label, description, iconBg }) => (
            <Link
              key={to}
              to={to}
              className="group flex items-start gap-4 rounded-2xl bg-card p-5 shadow-sm transition-all hover:shadow-md"
            >
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconBg}`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold">{label}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Recent docs */}
      {docs.length > 0 && (
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
              Documentos recentes
            </h2>
            <Link
              to="/documentos"
              className="text-xs text-muted-foreground underline-offset-4 hover:underline"
            >
              Ver todos
            </Link>
          </div>
          <Card>
            <CardContent className="p-0">
              <div className="divide-y divide-border/60">
                {docs.slice(0, 5).map((doc) => (
                  <Link
                    key={doc.id}
                    to={`/documentos/${doc.id}`}
                    className="flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-muted/30 first:rounded-t-2xl last:rounded-b-2xl"
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted">
                      <FileText className="h-3.5 w-3.5 text-muted-foreground" />
                    </div>
                    <span className="flex-1 truncate text-sm font-medium">{doc.title}</span>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {new Date(doc.created_at).toLocaleDateString('pt-BR')}
                    </span>
                  </Link>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
