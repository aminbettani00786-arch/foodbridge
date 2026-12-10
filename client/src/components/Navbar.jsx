import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import Button from './Button.jsx';
import StatusBadge from './StatusBadge.jsx';
import { useToast } from './Toast.jsx';

export function FoodBridgeLogo({ className = 'h-9 w-9' }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 40 40"
      fill="none"
      className={className}
    >
      <rect width="40" height="40" rx="12" fill="#1F3D2B" />
      <path
        d="M9.5 25c0-5.8 4.7-10.5 10.5-10.5S30.5 19.2 30.5 25"
        stroke="#FAF5EA"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M14 25c0-3.31 2.69-6 6-6s6 2.69 6 6"
        stroke="#4C9A57"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <circle cx="20" cy="25.5" r="2.5" fill="#F2A33A" />
    </svg>
  );
}

const PUBLIC_LINKS = [
  { label: 'How It Works', href: '/#how-it-works' },
  { label: 'Why It Matters', href: '/#problem' },
  { label: 'Stories', href: '/#stories' },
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
    <header className="sticky top-0 z-40 border-b border-[#E5DEC9]/80 bg-[#FAF5EA]/82 backdrop-blur-md">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          onClick={closeMobile}
          className="inline-flex items-center gap-3 rounded-xl text-[#1B1B18] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F3D2B]"
        >
          <FoodBridgeLogo className="h-9 w-9" />
          <span className="font-display text-xl font-bold tracking-tight text-[#1F3D2B]">
            FoodBridge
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
                      `rounded-xl px-3.5 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F3D2B] ${
                        isActive
                          ? 'bg-[#1F3D2B]/10 font-semibold text-[#1F3D2B] underline decoration-[#4C9A57] decoration-2 underline-offset-4'
                          : 'text-[#57564E] hover:bg-[#EFE8D8] hover:text-[#1B1B18]'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                ) : (
                  <a
                    href={item.href}
                    className="rounded-xl px-3.5 py-2 text-sm font-medium text-[#57564E] transition-colors hover:bg-[#EFE8D8] hover:text-[#1B1B18] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F3D2B]"
                  >
                    {item.label}
                  </a>
                )}
              </li>
            ))}
          </ul>

          {isAuthenticated ? (
            <div className="hidden items-center gap-3 md:flex">
              <div className="flex items-center gap-2 rounded-2xl border border-[#DFD4BC] bg-[#FFFDF8] px-3 py-1.5 shadow-xs">
                <span className="max-w-36 truncate text-xs font-semibold text-[#1B1B18]">
                  {user.name}
                </span>
                <StatusBadge
                  status={user.role === 'donor' ? 'available' : 'claimed'}
                  label={user.role === 'donor' ? 'Donor' : 'Receiver'}
                  showIcon={false}
                />
              </div>
              <Button variant="outline" size="sm" onClick={handleLogout}>
                <LogOut aria-hidden="true" className="h-3.5 w-3.5" />
                Log out
              </Button>
            </div>
          ) : (
            <div className="hidden items-center gap-2.5 md:flex">
              <Button variant="ghost" size="sm" to="/login">
                Log in
              </Button>
              <Button variant="primary" size="sm" to="/signup">
                Get Started
              </Button>
            </div>
          )}

          <button
            type="button"
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-panel"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#DFD4BC] bg-[#FFFDF8] text-[#1B1B18] transition-colors hover:bg-[#EFE8D8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F3D2B] md:hidden"
          >
            {mobileOpen ? (
              <X aria-hidden="true" className="h-5 w-5" />
            ) : (
              <Menu aria-hidden="true" className="h-5 w-5" />
            )}
          </button>
        </nav>
      </div>

      {mobileOpen ? (
        <div
          id="mobile-nav-panel"
          className="border-t border-[#E5DEC9] bg-[#FAF5EA]/95 px-4 py-4 backdrop-blur-md md:hidden"
        >
          {isAuthenticated ? (
            <div className="mb-3 flex items-center justify-between rounded-2xl border border-[#DFD4BC] bg-[#FFFDF8] px-3.5 py-2.5">
              <span className="truncate text-sm font-semibold text-[#1B1B18]">
                {user.name}
              </span>
              <StatusBadge
                status={user.role === 'donor' ? 'available' : 'claimed'}
                label={user.role === 'donor' ? 'Donor' : 'Receiver'}
                showIcon={false}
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
                      `block rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                        isActive
                          ? 'bg-[#1F3D2B]/10 font-semibold text-[#1F3D2B]'
                          : 'text-[#57564E] hover:bg-[#EFE8D8] hover:text-[#1B1B18]'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                ) : (
                  <a
                    href={item.href}
                    onClick={closeMobile}
                    className="block rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#57564E] hover:bg-[#EFE8D8] hover:text-[#1B1B18]"
                  >
                    {item.label}
                  </a>
                )}
              </li>
            ))}
          </ul>

          <div className="mt-4 border-t border-[#E5DEC9] pt-4">
            {isAuthenticated ? (
              <Button
                variant="outline"
                size="md"
                className="w-full"
                onClick={handleLogout}
              >
                <LogOut aria-hidden="true" className="h-4 w-4" />
                Log out
              </Button>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                <Button variant="outline" size="md" to="/login" onClick={closeMobile}>
                  Log in
                </Button>
                <Button variant="primary" size="md" to="/signup" onClick={closeMobile}>
                  Get Started
                </Button>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </header>
  );
}
