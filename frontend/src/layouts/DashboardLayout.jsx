import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import Sidebar from '../components/layout/Sidebar';
import Logo from '../components/common/Logo';
import Badge from '../components/common/Badge';
import { useAuth } from '../context/AuthContext';
import { capitalize } from '../utilities/formatters';

export default function DashboardLayout({ title, children }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { user } = useAuth();

  return (
    <div className="dashboard-shell flex min-h-screen">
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
            className="fixed inset-0 bg-navy-950/50 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close navigation menu"
          />
          <div className="menu-enter relative z-10 flex h-full">
            <Sidebar onNavigate={() => setDrawerOpen(false)} />
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="ml-2 mt-3 flex h-9 w-9 items-center justify-center rounded-full bg-white text-navy-900 shadow-card"
              aria-label="Close sidebar"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-navy-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 lg:hidden"
              aria-label="Open sidebar"
              aria-haspopup="dialog"
              aria-expanded={drawerOpen}
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="lg:hidden">
              <Logo size="sm" />
            </div>
            {title && (
              <h1 className="hidden text-lg font-bold text-navy-900 sm:block">{title}</h1>
            )}
          </div>

          {user && (
            <div className="flex items-center gap-2.5">
              <span className="hidden text-xs font-medium text-slate-500 sm:inline">
                Signed in as <strong className="text-navy-900">{user.full_name}</strong>
              </span>
              <Badge tone="found">{capitalize(user.role)}</Badge>
            </div>
          )}
        </header>

        <main className="page-enter flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
