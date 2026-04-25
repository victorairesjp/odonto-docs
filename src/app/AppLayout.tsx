import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import {
  FileText,
  FileType,
  LayoutDashboard,
  LogOut,
  Menu,
  Stethoscope,
  Users,
  X,
} from 'lucide-react';
import { useAuth, useDentistProfile } from '@/features/auth';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { Dentist } from '@/types';

const NAV = [
  { to: '/', label: 'Início', icon: LayoutDashboard },
  { to: '/pacientes', label: 'Pacientes', icon: Users },
  { to: '/templates', label: 'Templates', icon: FileType },
  { to: '/documentos', label: 'Documentos', icon: FileText },
];

interface SidebarProps {
  dentist: Dentist | null;
  initials: string;
  displayName: string;
  onClose: () => void;
  onLogout: () => void;
}

function SidebarContent({ dentist, initials, displayName, onClose, onLogout }: SidebarProps) {
  return (
    <div className="flex h-full flex-col">
      {/* Brand */}
      <Link
        to="/"
        onClick={onClose}
        className="flex h-16 shrink-0 items-center gap-3 border-b px-5 transition-colors hover:bg-muted/40"
      >
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary shadow-sm">
          <Stethoscope className="h-4 w-4 text-primary-foreground" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-bold leading-snug">Prontuário Odonto</p>
          <p className="truncate text-[11px] leading-none text-muted-foreground">
            Gestão de consultório
          </p>
        </div>
      </Link>

      {/* Nav */}
      <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto p-3">
        {NAV.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            onClick={onClose}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all',
                isActive
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
              )
            }
          >
            <Icon className="h-4 w-4 shrink-0" />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* User */}
      <div className="shrink-0 border-t p-3">
        <div className="flex items-center gap-3 rounded-lg px-2 py-2">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs font-bold text-primary">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold leading-tight">{displayName}</p>
            {dentist && (
              <p className="truncate text-[11px] leading-tight text-muted-foreground">
                CRO/{dentist.cro_state} {dentist.cro_number}
              </p>
            )}
          </div>
          <button
            onClick={onLogout}
            title="Sair"
            className="shrink-0 rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

export function AppLayout() {
  const { user, signOut } = useAuth();
  const { dentist } = useDentistProfile();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await signOut();
      navigate('/login', { replace: true });
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  const displayName = dentist?.full_name ?? user?.email ?? '';
  const initials = dentist?.full_name
    ? dentist.full_name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((n) => n[0])
        .join('')
        .toUpperCase()
    : (user?.email?.[0] ?? '?').toUpperCase();

  const sidebarProps: SidebarProps = {
    dentist,
    initials,
    displayName,
    onClose: () => setOpen(false),
    onLogout: handleLogout,
  };

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Desktop sidebar */}
      <aside className="hidden w-60 shrink-0 flex-col border-r bg-card md:flex">
        <SidebarContent {...sidebarProps} />
      </aside>

      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[1px] md:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Mobile sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-60 flex-col border-r bg-card transition-transform duration-200 md:hidden',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <SidebarContent {...sidebarProps} />
      </aside>

      {/* Main */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-3 border-b bg-card px-4 md:hidden">
          <Button variant="ghost" size="icon" onClick={() => setOpen((v) => !v)}>
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-md bg-primary">
              <Stethoscope className="h-3.5 w-3.5 text-primary-foreground" />
            </div>
            <span className="text-sm font-semibold">Prontuário Odonto</span>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto">
          <div className="p-5 md:p-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
