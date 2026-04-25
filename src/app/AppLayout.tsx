import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import {
  Bell,
  ChevronDown,
  FileText,
  FileType,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Menu,
  Stethoscope,
  Users,
  X,
} from 'lucide-react';
import { useAuth, useDentistProfile } from '@/features/auth';
import { cn } from '@/lib/utils';

const NAV = [
  { to: '/', label: 'Início', icon: LayoutDashboard },
  { to: '/pacientes', label: 'Pacientes', icon: Users },
  { to: '/templates', label: 'Templates', icon: FileType },
  { to: '/documentos', label: 'Documentos', icon: FileText },
];

function NavSidebar({
  onClose,
  onLogout,
}: {
  onClose: () => void;
  onLogout: () => Promise<void>;
}) {
  return (
    <div className="flex h-full flex-col px-4 py-5">
      {/* Logo */}
      <Link
        to="/"
        onClick={onClose}
        className="mb-7 flex items-center gap-3 rounded-xl px-2 py-1 transition-colors hover:bg-muted/60"
      >
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-foreground">
          <Stethoscope className="h-[17px] w-[17px] text-background" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-bold leading-tight">Prontuário</p>
          <p className="truncate text-[11px] leading-tight text-muted-foreground">
            Odontológico
          </p>
        </div>
      </Link>

      {/* Nav */}
      <nav className="flex flex-1 flex-col gap-1">
        {NAV.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            onClick={onClose}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all',
                isActive
                  ? 'bg-foreground text-background shadow-sm'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground',
              )
            }
          >
            <Icon className="h-[18px] w-[18px] shrink-0" />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <button
        onClick={() => void onLogout()}
        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground transition-all hover:bg-muted hover:text-destructive"
      >
        <LogOut className="h-[18px] w-[18px] shrink-0" />
        Sair
      </button>
    </div>
  );
}

export function AppLayout() {
  const { user, signOut } = useAuth();
  const { dentist } = useDentistProfile();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await signOut();
      navigate('/login', { replace: true });
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  const firstName =
    dentist?.full_name?.split(' ')[0] ?? user?.email?.split('@')[0] ?? '';

  const initials = dentist?.full_name
    ? dentist.full_name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((n) => n[0])
        .join('')
        .toUpperCase()
    : (user?.email?.[0] ?? '?').toUpperCase();

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Desktop sidebar */}
      <aside className="hidden w-56 shrink-0 border-r border-border/40 md:flex">
        <NavSidebar onClose={() => {}} onLogout={handleLogout} />
      </aside>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-foreground/20 backdrop-blur-[2px] md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-56 border-r border-border/40 bg-background transition-transform duration-200 md:hidden',
          mobileOpen ? 'flex translate-x-0' : '-translate-x-full',
        )}
      >
        <NavSidebar onClose={() => setMobileOpen(false)} onLogout={handleLogout} />
      </aside>

      {/* Main */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Top header */}
        <header className="flex h-[60px] shrink-0 items-center justify-between px-5 md:justify-end">
          {/* Mobile burger */}
          <button
            className="flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground hover:bg-muted md:hidden"
            onClick={() => setMobileOpen((v) => !v)}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          {/* Right actions */}
          <div className="flex items-center gap-1.5">
            <button
              className="flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted"
              title="Ajuda"
            >
              <HelpCircle className="h-[17px] w-[17px]" />
            </button>
            <button
              className="flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted"
              title="Notificações"
            >
              <Bell className="h-[17px] w-[17px]" />
            </button>
            <div className="ml-1 flex items-center gap-2 rounded-full border border-border bg-card px-2.5 py-1.5 shadow-sm">
              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-foreground text-[10px] font-semibold text-background">
                {initials}
              </div>
              <span className="hidden text-sm font-medium leading-none sm:block">
                {firstName}
              </span>
              <ChevronDown className="hidden h-3 w-3 text-muted-foreground sm:block" />
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          <div className="p-5 md:p-7">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
