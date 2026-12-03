import { useState } from 'react';
import { LayoutDashboard, LogOut, Menu, X } from 'lucide-react';
import Logo from '../common/Logo';
import Button from '../common/Button';
import { useAuth } from '../../context/AuthContext';
import { useScrollShadow } from '../../hooks/useScrollShadow';
import { PUBLIC_NAV_LINKS } from '../../utilities/constants';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const scrolled = useScrollShadow();
  const { user, isAuthenticated, logout } = useAuth();

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-all duration-200 ${
        scrolled
          ? 'border-b border-navy-800 bg-navy-950/95 shadow-soft backdrop-blur-xl'
          : 'border-b border-navy-800/80 bg-navy-950/90 backdrop-blur-lg'
      }`}
    >
      <div className="container-app flex h-16 items-center justify-between">
        <Logo light />

        {/* Desktop nav */}
        <nav className="hidden items-center gap-7 md:flex" aria-label="Main navigation">
          {PUBLIC_NAV_LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="nav-motion-link text-sm font-medium text-blue-100 transition-colors hover:text-white"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Desktop actions */}
        <div className="hidden items-center gap-3 md:flex">
          {isAuthenticated ? (
            <>
              <Button to={user.role === 'admin' ? '/admin' : '/dashboard'} variant="brand" size="sm">
                <LayoutDashboard className="h-3.5 w-3.5" />
                Dashboard
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="!text-blue-100 hover:!bg-white/10 hover:!text-white"
                onClick={logout}
              >
                <LogOut className="h-3.5 w-3.5" />
                Logout
              </Button>
            </>
          ) : (
            <>
              <Button
                to="/login"
                variant="ghost"
                size="sm"
                className="!text-blue-100 hover:!bg-white/10 hover:!text-white"
              >
                Sign in
              </Button>
              <Button
                to="/register"
                variant="secondary"
                size="sm"
                className="border-white bg-white text-navy-900 hover:border-blue-50 hover:bg-blue-50"
              >
                Get Started
              </Button>
            </>
          )}
        </div>

        {/* Mobile toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 md:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
          aria-controls="public-mobile-nav"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div
          id="public-mobile-nav"
          className="menu-enter border-t border-navy-800 bg-navy-950/95 px-4 pb-5 pt-3 shadow-card backdrop-blur-xl md:hidden"
        >
          <nav className="flex flex-col space-y-1" aria-label="Mobile navigation">
            {PUBLIC_NAV_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="mobile-nav-link rounded-lg px-3 py-2.5 text-sm font-medium text-blue-100 hover:bg-white/10 hover:text-white"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-navy-800 pt-4">
            {isAuthenticated ? (
              <>
                <Button
                  to={user.role === 'admin' ? '/admin' : '/dashboard'}
                  variant="brand"
                  onClick={() => setMobileOpen(false)}
                >
                  Dashboard
                </Button>
                <Button
                  variant="secondary"
                  className="!border-white/25 !bg-white/10 !text-white hover:!bg-white/20"
                  onClick={() => {
                    logout();
                    setMobileOpen(false);
                  }}
                >
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Button
                  to="/login"
                  variant="secondary"
                  className="!border-white/25 !bg-white/10 !text-white hover:!bg-white/20"
                  onClick={() => setMobileOpen(false)}
                >
                  Sign in
                </Button>
                <Button to="/register" variant="brand" onClick={() => setMobileOpen(false)}>
                  Get Started
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
