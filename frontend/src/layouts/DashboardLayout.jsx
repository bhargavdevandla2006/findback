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
    <div className="flex min-h-screen bg-slate-50">
      <div className="hidden lg:block">
        <Sidebar />
      </div>

      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-navy-950/50 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative z-10 flex h-full">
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
        <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 lg:hidden"
              aria-label="Open sidebar"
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

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
