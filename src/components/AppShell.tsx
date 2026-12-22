import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Activity,
  Coins,
  FileSearch,
  KeyRound,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  Play,
  Settings,
  ShieldAlert,
  Users,
  X,
} from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { useAuth } from '@/context/AuthContext';

export function AppShell() {
  const { user, organization, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { to: '/app/dashboard', label: 'Dashboard & Usage', icon: LayoutDashboard },
    { to: '/app/verify', label: 'API Playground', icon: Play },
    { to: '/app/services', label: 'Manage Services', icon: Layers },
    { to: '/app/credits', label: 'Credits & Plan', icon: Coins },
    { to: '/app/audit-logs', label: 'Audit Logs', icon: FileSearch },
    { to: '/app/users', label: 'Manage Users', icon: Users },
    { to: '/app/api-keys', label: 'Manage API Keys', icon: KeyRound },
    { to: '/app/settings', label: 'Settings', icon: Settings },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const SidebarContent = () => (
    <div className="flex h-full flex-col bg-obsidian text-slate-300">
      <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
        <Link to="/" onClick={() => setMobileOpen(false)}>
          <BrandLogo dark />
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Tenant pill */}
      <div className="mx-3 mt-4 rounded-xl border border-slate-800 bg-slate-900/80 p-3">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Organization #{organization?.id}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-400">
            <Activity className="h-2.5 w-2.5" />
            {organization?.status}
          </span>
        </div>
        <div className="mt-1 truncate text-sm font-bold text-white">
          {organization?.name}
        </div>
        <div className="mt-2 flex items-center justify-between text-xs">
          <span className="text-slate-400">Balance</span>
          <span className="font-mono font-semibold text-indigo-300 tabular-nums">
            {Number(organization?.creditBalance ?? 0).toLocaleString()} cr
          </span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="mt-5 flex-1 space-y-1 overflow-y-auto px-3">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-400 hover:bg-slate-800/80 hover:text-white'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}

        {user?.isSuperAdmin && (
          <div className="pt-4">
            <div className="px-3.5 pb-1.5 text-[10px] font-bold uppercase tracking-widest text-amber-400/90">
              SecureDApp Org ID 1
            </div>
            <NavLink
              to="/app/super-admin"
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-amber-500 text-slate-950 font-semibold'
                    : 'text-amber-300 hover:bg-amber-500/10'
                }`
              }
            >
              <ShieldAlert className="h-4 w-4 shrink-0" />
              <span>Super Admin</span>
            </NavLink>
          </div>
        )}
      </nav>

      {/* Footer user + logout */}
      <div className="border-t border-slate-800 p-3">
        <div className="flex items-center gap-3 rounded-xl bg-slate-900/70 p-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">
            {user?.fullName?.slice(0, 2).toUpperCase() || 'TS'}
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-xs font-semibold text-white">
              {user?.fullName}
            </div>
            <div className="truncate text-[11px] text-slate-400">
              {user?.role} · {user?.email}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-800 px-3 py-2 text-xs font-semibold text-slate-300 transition hover:bg-rose-500/15 hover:border-rose-500/30 hover:text-rose-300"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-64 h-full">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="text-sm font-semibold text-slate-800">
              TrustStack Console{' '}
              <span className="hidden text-slate-400 sm:inline">
                / {organization?.name}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/app/credits"
              className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 tabular-nums"
            >
              <Coins className="h-3.5 w-3.5" />
              <span>
                {Number(organization?.creditBalance ?? 0).toLocaleString()} credits
              </span>
            </Link>
            <a
              href="http://localhost:4000/docs"
              target="_blank"
              rel="noreferrer"
              className="hidden rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 sm:inline-block"
            >
              Swagger Docs
            </a>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
