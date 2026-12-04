import { Link } from 'react-router-dom';
import Logo from '../common/Logo';

export default function Footer() {
  return (
    <footer className="border-t border-neutral-800 bg-black text-neutral-300">
      <div className="container-app py-14">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <Logo light />
            <p className="mt-4 max-w-md text-sm leading-relaxed text-neutral-400">
              FindBack helps campuses and local communities reunite lost belongings with their
              owners through structured reporting, deterministic matching, and verified handoffs.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-neutral-800 bg-neutral-900 px-3 py-1 text-xs font-medium text-neutral-300">
              <span className="h-2 w-2 rounded-full bg-neutral-300" />
              Built with React, Node.js, Express &amp; Supabase PostgreSQL
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">Platform</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <a href="/#how-it-works" className="text-neutral-400 transition hover:text-white">
                  How It Works
                </a>
              </li>
              <li>
                <a href="/#features" className="text-neutral-400 transition hover:text-white">
                  Smart Matching
                </a>
              </li>
              <li>
                <a href="/#listings" className="text-neutral-400 transition hover:text-white">
                  Recent Listings
                </a>
              </li>
              <li>
                <a href="/#roles" className="text-neutral-400 transition hover:text-white">
                  Campus Roles
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">Account</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/login" className="text-neutral-400 transition hover:text-white">
                  Sign In
                </Link>
              </li>
              <li>
                <Link to="/register" className="text-neutral-400 transition hover:text-white">
                  Create Account
                </Link>
              </li>
              <li>
                <Link to="/browse" className="text-neutral-400 transition hover:text-white">
                  Browse Directory
                </Link>
              </li>
              <li>
                <Link to="/report-lost" className="text-neutral-400 transition hover:text-white">
                  Report Lost Item
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-neutral-800 pt-7 text-xs text-neutral-500 sm:flex-row sm:items-center">
          <p>&copy; {new Date().getFullYear()} FindBack Platform. All rights reserved.</p>
          <p>Designed for Colleges &amp; Communities · Secure Verification Workflow</p>
        </div>
      </div>
    </footer>
  );
}
