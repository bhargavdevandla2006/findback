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
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';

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

  const initials = user?.full_name
    ?.split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  return (
    <aside className="sticky top-0 flex h-screen w-64 shrink-0 flex-col border-r border-neutral-200 bg-white">
      <div className="flex h-20 flex-col justify-center border-b border-neutral-200 px-5">
        <Logo monochrome size="sm" />
        <p className="ml-9 mt-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-neutral-500">
          Campus community
        </p>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
        <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-neutral-500">
          Workspace
        </p>
        {links.map(({ label, to, icon: Icon, showUnread }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm font-semibold transition-all duration-200 ${
                isActive
                  ? 'border-black bg-black text-white shadow-md'
                  : 'border-transparent text-neutral-600 hover:translate-x-0.5 hover:bg-neutral-100 hover:text-black'
              }`
            }
          >
            <span className="flex items-center gap-3">
              <Icon className="h-4 w-4 shrink-0" />
              <span>{label}</span>
            </span>
            {showUnread && unreadCount > 0 && (
              <span className="rounded-full bg-black px-2 py-0.5 text-[11px] font-bold text-white">
                {unreadCount}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-neutral-200 p-4">
        {user && (
          <div className="mb-3 flex items-center gap-3 rounded-2xl border border-neutral-200 bg-neutral-50 p-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-black text-xs font-bold text-white">
              {initials || <User className="h-4 w-4" />}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-black">{user.full_name}</p>
              <p className="truncate text-xs text-neutral-500">{user.email}</p>
            </div>
          </div>
        )}
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-neutral-300 bg-white px-3 py-2.5 text-xs font-semibold text-neutral-700 transition hover:border-black hover:bg-black hover:text-white"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
