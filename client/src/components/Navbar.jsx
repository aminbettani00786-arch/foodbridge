import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Button from './Button.jsx';
import StatusBadge from './StatusBadge.jsx';
import { useToast } from './Toast.jsx';

export function FoodBridgeLogo({ className = 'h-8 w-8' }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 36 36"
      fill="none"
      className={className}
    >
      <rect width="36" height="36" rx="10" className="fill-emerald-700" />
      <path
        d="M9 22c0-4.97 4.03-9 9-9s9 4.03 9 9"
        stroke="white"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M12.5 22c0-3.04 2.46-5.5 5.5-5.5s5.5 2.46 5.5 5.5"
        stroke="#A7F3D0"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="18" cy="23.5" r="2" fill="white" />
    </svg>
  );
}

const PUBLIC_LINKS = [
  { label: 'The Problem', href: '/#problem' },
  { label: 'Features', href: '/#features' },
  { label: 'How It Works', href: '/#how-it-works' },
];

const DONOR_LINKS = [
  { label: 'Dashboard', to: '/dashboard' },
  { label: 'My Listings', to: '/my-listings' },
  { label: 'Profile', to: '/profile' },
];

const RECEIVER_LINKS = [
  { label: 'Dashboard', to: '/dashboard' },
  { label: 'Browse Food', to: '/browse' },
  { label: 'My Claims', to: '/my-claims' },
  { label: 'Profile', to: '/profile' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const closeMobile = () => setMobileOpen(false);

  const navLinks = !isAuthenticated
    ? PUBLIC_LINKS
    : user?.role === 'donor'
      ? DONOR_LINKS
      : RECEIVER_LINKS;

  const handleLogout = () => {
    closeMobile();
    logout();
    toast.info('You have been signed out.', 'Signed Out');
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          onClick={closeMobile}
          className="inline-flex items-center gap-2.5 rounded-lg text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
        >
          <FoodBridgeLogo className="h-8 w-8" />
          <span className="text-lg font-bold tracking-tight">
            Food<span className="text-emerald-700">Bridge</span>
          </span>
        </Link>

        <nav aria-label="Primary" className="flex items-center gap-2 md:gap-6">
          <ul className="hidden items-center gap-1 md:flex">
            {navLinks.map((item) => (
              <li key={item.label}>
                {item.to ? (
                  <NavLink
                    to={item.to}
                    className={({ isActive }) =>
                      `rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${
                        isActive
                          ? 'bg-emerald-50 text-emerald-800 underline decoration-emerald-600 decoration-2 underline-offset-4'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                ) : (
                  <a
                    href={item.href}
                    className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                  >
                    {item.label}
                  </a>
                )}
              </li>
            ))}
          </ul>

          {isAuthenticated ? (
            <div className="hidden items-center gap-3 md:flex">
              <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5">
                <span className="max-w-36 truncate text-xs font-semibold text-slate-800">
                  {user.name}
                </span>
                <StatusBadge
                  status={user.role === 'donor' ? 'available' : 'claimed'}
                  label={user.role === 'donor' ? 'Donor' : 'Receiver'}
                  showDot={false}
                />
              </div>
              <Button variant="outline" size="sm" onClick={handleLogout}>
                Log out
              </Button>
            </div>
          ) : (
            <div className="hidden items-center gap-2.5 md:flex">
              <Button variant="ghost" size="sm" to="/login">
                Log in
              </Button>
              <Button variant="primary" size="sm" to="/signup">
                Sign up
              </Button>
            </div>
          )}

          <button
            type="button"
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-panel"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 md:hidden"
          >
            {mobileOpen ? (
              <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5">
                <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
              </svg>
            ) : (
              <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5">
                <path
                  fillRule="evenodd"
                  d="M2 4.75A.75.75 0 0 1 2.75 4h14.5a.75.75 0 0 1 0 1.5H2.75A.75.75 0 0 1 2 4.75Zm0 5A.75.75 0 0 1 2.75 9h14.5a.75.75 0 0 1 0 1.5H2.75A.75.75 0 0 1 2 9.75Zm0 5a.75.75 0 0 1 .75-.75h14.5a.75.75 0 0 1 0 1.5H2.75a.75.75 0 0 1-.75-.75Z"
                  clipRule="evenodd"
                />
              </svg>
            )}
          </button>
        </nav>
      </div>

      {mobileOpen ? (
        <div
          id="mobile-nav-panel"
          className="border-t border-slate-200 bg-white px-4 py-4 md:hidden"
        >
          {isAuthenticated ? (
            <div className="mb-3 flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
              <span className="truncate text-sm font-semibold text-slate-900">
                {user.name}
              </span>
              <StatusBadge
                status={user.role === 'donor' ? 'available' : 'claimed'}
                label={user.role === 'donor' ? 'Donor' : 'Receiver'}
                showDot={false}
              />
            </div>
          ) : null}

          <ul className="flex flex-col gap-1">
            {navLinks.map((item) => (
              <li key={item.label}>
                {item.to ? (
                  <NavLink
                    to={item.to}
                    onClick={closeMobile}
                    className={({ isActive }) =>
                      `block rounded-lg px-3 py-2.5 text-sm font-medium ${
                        isActive
                          ? 'bg-emerald-50 text-emerald-800'
                          : 'text-slate-700 hover:bg-slate-100'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                ) : (
                  <a
                    href={item.href}
                    onClick={closeMobile}
                    className="block rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
                  >
                    {item.label}
                  </a>
                )}
              </li>
            ))}
          </ul>

          <div className="mt-4 border-t border-slate-100 pt-4">
            {isAuthenticated ? (
              <Button
                variant="outline"
                size="md"
                className="w-full"
                onClick={handleLogout}
              >
                Log out
              </Button>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                <Button variant="outline" size="md" to="/login" onClick={closeMobile}>
                  Log in
                </Button>
                <Button variant="primary" size="md" to="/signup" onClick={closeMobile}>
                  Sign up
                </Button>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </header>
  );
}
