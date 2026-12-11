import { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Activity, Menu, X, Sun, Moon, ArrowRight, LayoutDashboard } from 'lucide-react';
import { LinkButton } from '@/components/ui/Button';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';

const LINKS = [
  { to: '/features', label: 'Features' },
  { to: '/demo', label: 'Live demo' },
  { to: '/pricing', label: 'Pricing' },
  { to: '/docs', label: 'Docs' },
  { to: '/contact', label: 'Contact' },
];

export function Logo({ size = 'md' }: { size?: 'md' | 'lg' }) {
  const dims = size === 'lg' ? 'h-9 w-9' : 'h-8 w-8';
  return (
    <span className="flex items-center gap-2.5">
      <span className={`relative ${dims}`}>
        <svg viewBox="0 0 32 32" className="h-full w-full">
          <circle cx="16" cy="16" r="6.5" className="fill-accent-500" />
          <ellipse cx="16" cy="16" rx="13.5" ry="5" fill="none" strokeWidth="2" className="stroke-aurora-500" transform="rotate(-25 16 16)" />
          <circle cx="27" cy="10" r="2" className="fill-aurora-300" />
        </svg>
      </span>
      <span className={`font-display font-semibold tracking-tight text-ink-50 ${size === 'lg' ? 'text-2xl' : 'text-lg'}`}>
        Orbit
      </span>
    </span>
  );
}

function ThemeToggle() {
  const { theme, toggle } = useTheme();
  return (
    <button
      onClick={toggle}
      aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
      className="glass flex h-9 w-9 items-center justify-center rounded-xl text-ink-400 transition-colors hover:text-ink-100"
    >
      {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
    </button>
  );
}

export function MarketingNav() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  return (
    <motion.header
      initial={{ y: -60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.21, 0.6, 0.35, 1] }}
      className={`fixed inset-x-0 top-0 z-[80] transition-all duration-300 ${
        scrolled ? 'glass border-b border-white/[0.06]' : 'bg-transparent'
      }`}
    >
      <nav className="section-pad flex h-16 items-center justify-between" aria-label="Main">
        <Link to="/" aria-label="Orbit home">
          <Logo />
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {LINKS.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) =>
                `rounded-lg px-3.5 py-2 text-sm transition-colors ${
                  isActive ? 'text-ink-50' : 'text-ink-400 hover:text-ink-100'
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <ThemeToggle />
          {loading ? (
            <div className="skeleton h-9 w-24 rounded-xl" />
          ) : user ? (
            <LinkButton to="/app" size="sm">
              <LayoutDashboard size={14} /> Dashboard
            </LinkButton>
          ) : (
            <>
              <LinkButton to="/login" variant="ghost" size="sm">
                Sign in
              </LinkButton>
              <LinkButton to="/register" size="sm">
                Get started <ArrowRight size={14} />
              </LinkButton>
            </>
          )}
        </div>

        <button
          className="glass flex h-9 w-9 items-center justify-center rounded-xl text-ink-200 md:hidden"
          onClick={() => setMenuOpen((o) => !o)}
          aria-expanded={menuOpen}
          aria-label="Toggle navigation menu"
        >
          {menuOpen ? <X size={17} /> : <Menu size={17} />}
        </button>
      </nav>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="glass overflow-hidden border-t border-white/[0.06] md:hidden"
          >
            <div className="flex flex-col gap-1 px-5 py-4">
              {LINKS.map((l) => (
                <Link
                  key={l.to}
                  to={l.to}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-[15px] text-ink-200 hover:bg-white/5"
                >
                  {l.label}
                </Link>
              ))}
              <div className="mt-3 flex items-center gap-3 border-t border-white/[0.06] pt-4">
                <ThemeToggle />
                {user ? (
                  <LinkButton to="/app" size="sm" className="flex-1" onClick={() => navigate('/app')}>
                    Dashboard
                  </LinkButton>
                ) : (
                  <>
                    <LinkButton to="/login" variant="secondary" size="sm" className="flex-1">
                      Sign in
                    </LinkButton>
                    <LinkButton to="/register" size="sm" className="flex-1">
                      Get started
                    </LinkButton>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
