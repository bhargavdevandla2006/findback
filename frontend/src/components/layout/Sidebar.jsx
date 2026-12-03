import { NavLink, useNavigate } from 'react-router-dom';
import {
  Bell,
  CheckSquare,
  FileText,
  LayoutDashboard,
  LogOut,
  PackagePlus,
  Search,
  ShieldCheck,
  User,
} from 'lucide-react';
import Logo from '../common/Logo';
import Badge from '../common/Badge';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import { capitalize } from '../../utilities/formatters';

const BASE_LINKS = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'Browse Items', to: '/browse', icon: Search },
  { label: 'Report Lost', to: '/report-lost', icon: PackagePlus },
  { label: 'Report Found', to: '/report-found', icon: PackagePlus },
  { label: 'My Reports', to: '/my-reports', icon: FileText },
  { label: 'My Claims', to: '/my-claims', icon: CheckSquare },
  { label: 'Notifications', to: '/notifications', icon: Bell, showUnread: true },
  { label: 'Profile', to: '/profile', icon: User },
];

export default function Sidebar({ onNavigate }) {
  const { user, logout } = useAuth();
  const { unreadCount } = useSocket();
  const navigate = useNavigate();
  const role = user?.role || 'student';

  const links =
    role === 'admin'
      ? [...BASE_LINKS, { label: 'Admin Panel', to: '/admin', icon: ShieldCheck }]
      : BASE_LINKS;

  function handleLogout() {
    logout();
    if (onNavigate) onNavigate();
    navigate('/login');
  }

  return (
    <aside className="sticky top-0 flex h-screen w-64 shrink-0 flex-col border-r border-slate-200 bg-white">
      <div className="flex h-16 items-center border-b border-slate-100 px-5">
        <Logo size="sm" />
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {links.map(({ label, to, icon: Icon, showUnread }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-navy-900 text-white shadow-soft'
                  : 'text-slate-600 hover:translate-x-0.5 hover:bg-slate-100 hover:text-navy-900'
              }`
            }
          >
            <span className="flex items-center gap-3">
              <Icon className="h-4 w-4 shrink-0" />
              <span>{label}</span>
            </span>
            {showUnread && unreadCount > 0 && (
              <span className="rounded-full bg-brand-600 px-2 py-0.5 text-[11px] font-bold text-white">
                {unreadCount}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-slate-100 p-4">
        {user && (
          <div className="mb-3 rounded-xl border border-slate-100 bg-slate-50 p-3">
            <div className="flex items-center justify-between gap-2">
              <p className="truncate text-sm font-bold text-navy-900">{user.full_name}</p>
              <Badge tone="neutral">{capitalize(user.role)}</Badge>
            </div>
            <p className="mt-0.5 truncate text-xs text-slate-500">{user.email}</p>
          </div>
        )}
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
