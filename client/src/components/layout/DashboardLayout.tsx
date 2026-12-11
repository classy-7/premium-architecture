import { Navigate, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity, MonitorDot, Settings, CreditCard, ShieldCheck, LogOut, Menu, X, Sun, Moon, ExternalLink,
} from 'lucide-react';
import { Logo } from '@/components/layout/MarketingNav';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { Spinner } from '@/components/ui/primitives';
import { Dropdown, DropdownItem } from '@/components/ui/Dropdown';
import { initials } from '@/lib/format';

const NAV = [
  { to: '/app', label: 'Overview', icon: Activity, end: true },
  { to: '/app/monitors', label: 'Monitors', icon: MonitorDot },
  { to: '/app/subscription', label: 'Subscription', icon: CreditCard },
  { to: '/app/settings', label: 'Settings', icon: Settings },
];

export default function DashboardLayout() {
  const { user, loading, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (loading) return <Spinner />;
  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />;

  const navItems = user.role === 'ADMIN' ? [...NAV, { to: '/app/admin', label: 'Admin', icon: ShieldCheck }] : NAV;

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between px-5">
        <Logo />
        <button className="text-ink-500 lg:hidden" onClick={() => setMobileOpen(false)} aria-label="Close sidebar">
          <X size={18} />
        </button>
      </div>
      <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Dashboard">
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition-all ${
                isActive
                  ? 'bg-accent-500/12 text-ink-50 shadow-[inset_0_0_0_1px_rgba(139,124,246,0.25)]'
                  : 'text-ink-400 hover:bg-white/[0.04] hover:text-ink-100'
              }`
            }
          >
            <Icon size={16} className="shrink-0" />
            {label}
          </NavLink>
        ))}
        <div className="!mt-6 border-t border-white/[0.06] pt-4">
          <a
            href="/"
            className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm text-ink-400 transition-colors hover:bg-white/[0.04] hover:text-ink-100"
          >
            <ExternalLink size={16} /> Back to site
          </a>
        </div>
      </nav>
      <div className="border-t border-white/[0.06] p-3">
        <Dropdown
          align="left"
          trigger={
            <span className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left hover:bg-white/[0.04]">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-accent-500 to-aurora-500 text-xs font-semibold text-white">
                {initials(user.name)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-ink-100">{user.name}</span>
                <span className="block truncate text-xs text-ink-500">{user.email}</span>
              </span>
            </span>
          }
        >
          {(close) => (
            <>
              <DropdownItem onClick={() => { close(); window.location.href = '/app/settings'; }}>
                <Settings size={14} /> Account settings
              </DropdownItem>
              <DropdownItem danger onClick={() => { close(); void logout(); }}>
                <LogOut size={14} /> Sign out
              </DropdownItem>
            </>
          )}
        </Dropdown>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-surface-950">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(60%_40%_at_70%_0%,rgba(117,97,232,0.08),transparent_70%)]" />
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-white/[0.06] bg-surface-900/50 backdrop-blur-xl lg:block">
        {sidebar}
      </aside>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/60 lg:hidden"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="fixed inset-y-0 left-0 z-50 w-64 border-r border-white/[0.06] bg-surface-900 lg:hidden"
            >
              {sidebar}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="relative lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-white/[0.06] bg-surface-950/70 px-4 backdrop-blur-xl sm:px-6">
          <button
            className="glass flex h-9 w-9 items-center justify-center rounded-xl text-ink-300 lg:hidden"
            onClick={() => setMobileOpen(true)}
            aria-label="Open sidebar"
          >
            <Menu size={17} />
          </button>
          <div className="hidden text-sm text-ink-500 lg:block">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </div>
          <div className="ml-auto flex items-center gap-2">
            <button
              onClick={toggle}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              className="glass flex h-9 w-9 items-center justify-center rounded-xl text-ink-400 transition-colors hover:text-ink-100"
            >
              {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            </button>
            <button
              onClick={() => void logout()}
              className="glass flex h-9 items-center gap-2 rounded-xl px-3 text-xs font-medium text-ink-300 transition-colors hover:text-ink-100"
            >
              <LogOut size={14} /> <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </header>
        <main className="px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
