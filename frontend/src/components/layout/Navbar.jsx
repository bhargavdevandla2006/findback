import { useEffect, useRef, useState } from 'react';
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
];

function routeLinkClass({ isActive }) {
  return `nav-motion-link font-semibold transition-colors hover:text-white ${
    isActive ? 'text-white' : 'text-neutral-300'
  }`;
}

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState(null);
  const reportMenuRef = useRef(null);
  const sectionMenuRef = useRef(null);
  const scrolled = useScrollShadow();
  const { pathname } = useLocation();
  const { user, isAuthenticated, logout } = useAuth();
  const isLanding = pathname === '/';
  const routeLinks = ROUTE_NAV_LINKS;
  const activeSectionLink = PUBLIC_NAV_LINKS.some(
    (link) => activeSection === link.href.split('#')[1]
  );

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
    return routeLinks.map(({ label, to }) => {
      const isCurrentRoute = pathname === to;
      const isIndicatorActive =
        isCurrentRoute && (to !== '/' || activeSection === null);

      return (
        <NavLink
          key={to}
          to={to}
          data-nav-active={isIndicatorActive}
          onClick={() => {
            if (mobile) setMobileOpen(false);
            if (to === '/' && isLanding) {
              setActiveSection(null);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
          className={`${routeLinkClass({ isActive: isCurrentRoute })} ${
            mobile ? 'rounded-lg px-3 py-2.5 text-sm' : 'text-[13px]'
          }`}
        >
          {label}
        </NavLink>
      );
    });
  }

  function renderSectionLinks(mobile = false) {
    if (!isLanding) return null;

    const links = mobile ? PUBLIC_NAV_LINKS : PUBLIC_NAV_LINKS.slice(0, 2);

    return links.map((link) => {
      const sectionId = link.href.split('#')[1];
      const isActive = activeSection === sectionId;

      return (
        <a
          key={link.label}
          href={link.href}
          aria-current={isActive ? 'location' : undefined}
          data-nav-active={isActive}
          onClick={() => {
            setActiveSection(sectionId);
            if (mobile) setMobileOpen(false);
          }}
          className={`nav-motion-link font-semibold transition-colors hover:text-white ${
            isActive ? 'text-white' : 'text-neutral-300'
          } ${mobile ? 'mobile-nav-link rounded-lg px-3 py-2.5 text-sm' : 'text-[13px]'}`}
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
      <div className="container-app flex h-[4.5rem] items-center justify-between gap-3 lg:gap-4">
        <Logo light monochrome size="md" />

        <nav
          className="hidden min-w-0 flex-1 items-center justify-center gap-4 lg:flex"
          aria-label="Main navigation"
        >
          {renderRouteLinks()}
          {isLanding && (
            <details ref={sectionMenuRef} className="relative">
              <summary
                aria-current={activeSectionLink ? 'location' : undefined}
                data-nav-active={activeSectionLink}
                className="nav-motion-link flex cursor-pointer list-none items-center gap-1.5 text-[13px] font-semibold text-neutral-300 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                More
                <ChevronDown className="h-3.5 w-3.5" />
              </summary>
              <div className="absolute left-0 top-full z-50 mt-3 w-48 rounded-2xl border border-neutral-200 bg-white p-1.5 text-sm text-neutral-900 shadow-xl">
                {PUBLIC_NAV_LINKS.map((link) => {
                  const sectionId = link.href.split('#')[1];
                  const isActive = activeSection === sectionId;

                  return (
                    <a
                      key={link.label}
                      href={link.href}
                      aria-current={isActive ? 'location' : undefined}
                      onClick={() => {
                        setActiveSection(sectionId);
                        if (sectionMenuRef.current) sectionMenuRef.current.open = false;
                      }}
                      className="flex items-center justify-between rounded-xl px-3 py-2.5 text-[13px] font-semibold text-neutral-700 transition hover:bg-neutral-100 hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-500"
                    >
                      {link.label}
                      {isActive && <span className="h-1.5 w-1.5 rounded-full bg-black" />}
                    </a>
                  );
                })}
              </div>
            </details>
          )}
        </nav>

        <div className="hidden shrink-0 items-center gap-2 lg:flex">
          <details ref={reportMenuRef} className="relative">
            <summary className="flex cursor-pointer list-none items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2.5 text-xs font-semibold text-white transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
              Report item
              <ChevronDown className="h-3.5 w-3.5" />
            </summary>
            <div className="absolute right-0 top-full z-50 mt-2 w-56 rounded-2xl border border-neutral-200 bg-white p-1.5 text-sm text-neutral-900 shadow-xl">
              <Link
                to="/report-lost"
                onClick={() => {
                  if (reportMenuRef.current) reportMenuRef.current.open = false;
                }}
                className="block rounded-xl px-3 py-2.5 transition hover:bg-neutral-100"
              >
                <span className="block font-semibold">Report a lost item</span>
                <span className="mt-0.5 block text-xs text-neutral-500">
                  Tell the community what is missing
                </span>
              </Link>
              <Link
                to="/report-found"
                onClick={() => {
                  if (reportMenuRef.current) reportMenuRef.current.open = false;
                }}
                className="block rounded-xl px-3 py-2.5 transition hover:bg-neutral-100"
              >
                <span className="block font-semibold">Report a found item</span>
                <span className="mt-0.5 block text-xs text-neutral-500">
                  Help return something to its owner
                </span>
              </Link>
            </div>
          </details>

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

        <div className="ml-auto flex shrink-0 items-center gap-2 lg:ml-0">
          <ThemeToggle compact />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white lg:hidden"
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
          className="menu-enter border-t border-neutral-800 bg-black px-4 pb-5 pt-3 shadow-xl lg:hidden"
        >
          <nav className="flex flex-col space-y-1" aria-label="Mobile navigation">
            {renderRouteLinks(true)}
            {renderSectionLinks(true)}
          </nav>
          <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-neutral-800 pt-4">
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
