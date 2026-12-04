import { useEffect, useState } from 'react';
import { ArrowUpRight, ChevronDown, LayoutDashboard, LogOut, Menu, UserRound, X } from 'lucide-react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import Logo from '../common/Logo';
import Button from '../common/Button';
import ThemeToggle from '../common/ThemeToggle';
import { useAuth } from '../../context/AuthContext';
import { useScrollShadow } from '../../hooks/useScrollShadow';
import { PUBLIC_NAV_LINKS } from '../../utilities/constants';

const ROUTE_NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Explore Items', to: '/browse' },
  { label: 'Report Lost Item', to: '/report-lost' },
  { label: 'Report Found Item', to: '/report-found' },
];

function routeLinkClass({ isActive }) {
  return `nav-motion-link text-xs font-semibold transition-colors hover:text-white ${
    isActive ? 'text-white' : 'text-neutral-300'
  }`;
}

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState(null);
  const scrolled = useScrollShadow();
  const { pathname } = useLocation();
  const { user, isAuthenticated, logout } = useAuth();
  const isLanding = pathname === '/';
  const routeLinks = isLanding ? ROUTE_NAV_LINKS.slice(0, 2) : ROUTE_NAV_LINKS;

  useEffect(() => {
    const sections = isLanding
      ? PUBLIC_NAV_LINKS.map((link) => document.getElementById(link.href.split('#')[1])).filter(Boolean)
      : [];

    if (sections.length === 0) {
      setActiveSection(null);
      return undefined;
    }

    let frameId;
    const updateActiveSection = () => {
      cancelAnimationFrame(frameId);
      frameId = requestAnimationFrame(() => {
        const headerHeight = document.querySelector('header')?.getBoundingClientRect().height || 0;
        const scrollPaddingTop =
          Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
        const activeLine = headerHeight + scrollPaddingTop + 1;
        let currentSection = null;

        for (const section of sections) {
          if (section.getBoundingClientRect().top <= activeLine) {
            currentSection = section.id;
          } else {
            break;
          }
        }

        if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
          currentSection = sections[sections.length - 1].id;
        }

        setActiveSection(currentSection);
      });
    };

    updateActiveSection();
    window.addEventListener('scroll', updateActiveSection, { passive: true });
    window.addEventListener('resize', updateActiveSection);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('scroll', updateActiveSection);
      window.removeEventListener('resize', updateActiveSection);
    };
  }, [isLanding]);

  function handleLogout() {
    logout();
    setMobileOpen(false);
  }

  function renderRouteLinks(mobile = false) {
    return routeLinks.map(({ label, to }) => (
      <NavLink
        key={to}
        to={to}
        onClick={() => {
          if (mobile) setMobileOpen(false);
          if (to === '/' && isLanding) window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        className={`${routeLinkClass({ isActive: pathname === to })} ${mobile ? 'rounded-lg px-3 py-2.5 text-sm' : ''}`}
      >
        {label}
      </NavLink>
    ));
  }

  function renderSectionLinks(mobile = false) {
    if (!isLanding) return null;

    return PUBLIC_NAV_LINKS.map((link) => {
      const sectionId = link.href.split('#')[1];
      const isActive = activeSection === sectionId;

      return (
        <a
          key={link.label}
          href={link.href}
          aria-current={isActive ? 'location' : undefined}
          onClick={() => {
            setActiveSection(sectionId);
            if (mobile) setMobileOpen(false);
          }}
          className={`nav-motion-link text-xs font-semibold transition-colors hover:text-white ${
            isActive ? 'text-white' : 'text-neutral-300'
          } ${mobile ? 'mobile-nav-link rounded-lg px-3 py-2.5 text-sm' : ''}`}
        >
          {link.label}
        </a>
      );
    });
  }

  return (
    <header
      className={`sticky top-0 z-40 w-full border-b border-neutral-800 bg-black/95 text-white backdrop-blur-xl transition-shadow duration-200 ${
        scrolled ? 'shadow-lg shadow-black/20' : ''
      }`}
    >
      <div className="container-app flex h-16 items-center justify-between gap-3">
        <Logo light monochrome size="sm" />

        <nav className="hidden items-center gap-4 2xl:flex" aria-label="Main navigation">
          {renderRouteLinks()}
          {renderSectionLinks()}
        </nav>

        <div className="hidden items-center gap-2 2xl:flex">
          {isLanding && (
            <>
              <Button
                to="/report-lost"
                variant="secondary"
                size="sm"
                className="!border-white/25 !bg-white/10 !text-white hover:!bg-white/20"
              >
                Report Lost
              </Button>
              <Button
                to="/report-found"
                variant="secondary"
                size="sm"
                className="!border-white/25 !bg-white/10 !text-white hover:!bg-white/20"
              >
                Report Found
              </Button>
            </>
          )}

          {isAuthenticated ? (
            <details className="profile-menu relative">
              <summary
                className="flex cursor-pointer list-none items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                aria-label="Open profile menu"
              >
                <UserRound className="h-4 w-4" />
                <span className="max-w-28 truncate">{user?.full_name?.split(/\s+/)[0] || 'Account'}</span>
                <ChevronDown className="h-3.5 w-3.5" />
              </summary>
              <div className="absolute right-0 top-full z-50 mt-2 w-48 rounded-xl border border-neutral-200 bg-white p-1.5 text-sm text-neutral-900 shadow-xl">
                <Link
                  to={user?.role === 'admin' ? '/admin' : '/dashboard'}
                  className="flex items-center gap-2 rounded-lg px-3 py-2 font-semibold transition hover:bg-neutral-100"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  Dashboard
                </Link>
                <Link
                  to="/profile"
                  className="flex items-center gap-2 rounded-lg px-3 py-2 font-medium transition hover:bg-neutral-100"
                >
                  <UserRound className="h-4 w-4" />
                  Profile
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left font-medium transition hover:bg-neutral-100"
                >
                  <LogOut className="h-4 w-4" />
                  Sign out
                </button>
              </div>
            </details>
          ) : (
            <>
              <Button
                to="/login"
                variant="ghost"
                size="sm"
                className="!text-neutral-200 hover:!bg-white/10 hover:!text-white"
              >
                Sign in
              </Button>
              <Button
                to="/register"
                variant="secondary"
                size="sm"
                className="!border-white !bg-white !text-black hover:!bg-neutral-200"
              >
                Create account
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Button>
            </>
          )}
        </div>

        <div className="ml-auto flex items-center gap-2 2xl:ml-0">
          <ThemeToggle compact />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white 2xl:hidden"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            aria-controls="public-mobile-nav"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div
          id="public-mobile-nav"
          className="menu-enter border-t border-neutral-800 bg-black px-4 pb-5 pt-3 shadow-xl 2xl:hidden"
        >
          <nav className="flex flex-col space-y-1" aria-label="Mobile navigation">
            {renderRouteLinks(true)}
            {renderSectionLinks(true)}
          </nav>
          <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-neutral-800 pt-4">
            {isLanding && (
              <>
                <Button
                  to="/report-lost"
                  variant="secondary"
                  size="sm"
                  className="!border-white/25 !bg-white/10 !text-white hover:!bg-white/20"
                  onClick={() => setMobileOpen(false)}
                >
                  Report Lost
                </Button>
                <Button
                  to="/report-found"
                  variant="secondary"
                  size="sm"
                  className="!border-white/25 !bg-white/10 !text-white hover:!bg-white/20"
                  onClick={() => setMobileOpen(false)}
                >
                  Report Found
                </Button>
              </>
            )}
            {isAuthenticated ? (
              <>
                <Button
                  to={user?.role === 'admin' ? '/admin' : '/dashboard'}
                  variant="secondary"
                  size="sm"
                  className="!border-white/25 !bg-white/10 !text-white hover:!bg-white/20"
                  onClick={() => setMobileOpen(false)}
                >
                  Dashboard
                </Button>
                <Button
                  to="/profile"
                  variant="secondary"
                  size="sm"
                  className="!border-white/25 !bg-white/10 !text-white hover:!bg-white/20"
                  onClick={() => setMobileOpen(false)}
                >
                  Profile
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  className="!border-white/25 !bg-white/10 !text-white hover:!bg-white/20"
                  onClick={handleLogout}
                >
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Button
                  to="/login"
                  variant="secondary"
                  size="sm"
                  className="!border-white/25 !bg-white/10 !text-white hover:!bg-white/20"
                  onClick={() => setMobileOpen(false)}
                >
                  Sign in
                </Button>
                <Button
                  to="/register"
                  variant="secondary"
                  size="sm"
                  className="!border-white !bg-white !text-black hover:!bg-neutral-200"
                  onClick={() => setMobileOpen(false)}
                >
                  Register
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
