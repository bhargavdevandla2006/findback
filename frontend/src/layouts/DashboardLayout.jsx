import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import Sidebar from '../components/layout/Sidebar';
import Logo from '../components/common/Logo';
import ThemeToggle from '../components/common/ThemeToggle';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function DashboardLayout({ title, children }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { theme } = useTheme();
  const darkMode = theme === 'dark';
  const { user } = useAuth();
  const userInitials = user?.full_name
    ?.trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  return (
    <div className={`dashboard-shell flex min-h-screen ${darkMode ? 'dark-mode' : ''}`}>
      <div className="hidden lg:block">
        <Sidebar />
      </div>

      {drawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Dashboard navigation"
          className="fixed inset-0 z-50 flex lg:hidden"
        >
          <button
            type="button"
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close navigation menu"
          />
          <div className="menu-enter relative z-10 flex h-full">
            <Sidebar onNavigate={() => setDrawerOpen(false)} />
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="ml-2 mt-3 flex h-9 w-9 items-center justify-center rounded-full bg-white text-black shadow-md"
              aria-label="Close sidebar"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-20 shrink-0 items-center justify-between border-b border-white/10 bg-gradient-to-r from-black via-neutral-950 to-neutral-800 px-4 shadow-lg sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white lg:hidden"
              aria-label="Open sidebar"
              aria-haspopup="dialog"
              aria-expanded={drawerOpen}
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="lg:hidden">
              <Logo light monochrome size="sm" />
            </div>
            {title && (
              <div className="hidden border-l border-white/15 pl-4 lg:block">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-neutral-300">
                  FindBack workspace
                </p>
                <h1 className="mt-0.5 truncate text-base font-bold text-white">{title}</h1>
              </div>
            )}
          </div>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            {user && (
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 text-sm font-bold text-white">
                  {userInitials || '?'}
                </span>
                <span className="hidden max-w-56 sm:block">
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-neutral-300">
                    Welcome back
                  </span>
                  <strong className="block truncate text-xs text-white">{user.full_name}</strong>
                </span>
              </div>
            )}
          </div>
        </header>

        <main className="page-enter mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-7 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
