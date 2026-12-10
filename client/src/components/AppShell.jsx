import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Package,
  Search,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import Button from './Button.jsx';
import { FoodBridgeLogo } from './Navbar.jsx';
import StatusBadge from './StatusBadge.jsx';
import { useToast } from './Toast.jsx';

const DONOR_NAV = [
  { label: 'Dashboard', shortLabel: 'Home', to: '/dashboard', Icon: LayoutDashboard },
  { label: 'My Listings', shortLabel: 'Listings', to: '/my-listings', Icon: Package },
  { label: 'Profile', shortLabel: 'Profile', to: '/profile', Icon: User },
];

const RECEIVER_NAV = [
  { label: 'Dashboard', shortLabel: 'Home', to: '/dashboard', Icon: LayoutDashboard },
  { label: 'Browse Food', shortLabel: 'Browse', to: '/browse', Icon: Search },
  { label: 'My Claims', shortLabel: 'Claims', to: '/my-claims', Icon: ClipboardList },
  { label: 'Profile', shortLabel: 'Profile', to: '/profile', Icon: User },
];

export default function AppShell({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const isDonor = user?.role === 'donor';
  const navItems = isDonor ? DONOR_NAV : RECEIVER_NAV;

  const handleLogout = () => {
    logout();
    toast.info('You have been signed out.', 'Signed Out');
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[#FAF5EA] text-[#1B1B18] md:flex">
      {/* Desktop Left Sidebar */}
      <aside
        aria-label="Workspace navigation"
        className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col justify-between border-r border-[#E5DEC9] bg-[#FFFDF8]/95 px-4 py-6 md:flex"
      >
        <div>
          <Link
            to="/"
            className="flex items-center gap-3 rounded-2xl px-2 py-1.5 text-[#1B1B18] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F3D2B]"
          >
            <FoodBridgeLogo className="h-9 w-9" />
            <div>
              <span className="block font-display text-lg font-bold tracking-tight text-[#1F3D2B]">
                FoodBridge
              </span>
              <span className="block text-[11px] font-medium text-[#57564E]">
                {isDonor ? 'Donor Workspace' : 'Receiver Workspace'}
              </span>
            </div>
          </Link>

          <nav aria-label="Primary" className="mt-8">
            <ul className="space-y-1.5">
              {navItems.map(({ label, to, Icon }) => (
                <li key={to}>
                  <NavLink
                    to={to}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-medium transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F3D2B] ${
                        isActive
                          ? 'bg-[#1F3D2B] font-semibold text-[#FAF5EA] shadow-editorial'
                          : 'text-[#57564E] hover:bg-[#F3EBDA] hover:text-[#1B1B18]'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <Icon
                          aria-hidden="true"
                          className={`h-4.5 w-4.5 shrink-0 ${
                            isActive ? 'text-[#F2A33A]' : 'text-[#4C9A57]'
                          }`}
                        />
                        <span>{label}</span>
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="space-y-3 border-t border-[#E5DEC9] pt-5">
          <div className="rounded-2xl border border-[#E5DEC9] bg-[#FAF5EA]/85 p-3.5">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1F3D2B] font-display text-xs font-bold text-[#FAF5EA]">
                {user?.name?.slice(0, 2).toUpperCase() || 'FB'}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-[#1B1B18]">
                  {user?.name}
                </p>
                <p className="truncate text-xs text-[#57564E]">
                  {user?.area || user?.email}
                </p>
              </div>
            </div>
            <div className="mt-2.5">
              <StatusBadge
                status={isDonor ? 'available' : 'claimed'}
                label={isDonor ? 'Donor Partner' : 'Receiver Partner'}
                showIcon={false}
              />
            </div>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={handleLogout}
            className="w-full justify-center"
          >
            <LogOut aria-hidden="true" className="h-4 w-4" />
            Log out
          </Button>
        </div>
      </aside>

      {/* Mobile Sticky Top Header */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#E5DEC9] bg-[#FAF5EA]/88 px-4 backdrop-blur-md md:hidden">
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F3D2B]"
          >
            <FoodBridgeLogo className="h-8 w-8" />
            <span className="font-display text-lg font-bold tracking-tight text-[#1F3D2B]">
              FoodBridge
            </span>
          </Link>

          <div className="flex items-center gap-2">
            <StatusBadge
              status={isDonor ? 'available' : 'claimed'}
              label={isDonor ? 'Donor' : 'Receiver'}
              showIcon={false}
            />
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Log out"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#DFD4BC] bg-[#FFFDF8] text-[#1B1B18] transition-colors hover:bg-[#F3EBDA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F3D2B]"
            >
              <LogOut aria-hidden="true" className="h-4 w-4" />
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-7 pb-24 sm:px-6 md:py-10 lg:px-10">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-[#E5DEC9] bg-[#FFFDF8]/95 px-2 pt-1.5 pb-[max(0.45rem,env(safe-area-inset-bottom))] backdrop-blur-md md:hidden"
      >
        <ul
          className={`mx-auto grid max-w-md gap-1 ${
            navItems.length === 4 ? 'grid-cols-4' : 'grid-cols-3'
          }`}
        >
          {navItems.map(({ shortLabel, to, Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center gap-1 rounded-2xl py-1.5 text-[11px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F3D2B] ${
                    isActive
                      ? 'bg-[#1F3D2B] text-[#FAF5EA]'
                      : 'text-[#57564E] hover:bg-[#F3EBDA] hover:text-[#1B1B18]'
                  }`
                }
              >
                <Icon aria-hidden="true" className="h-4.5 w-4.5" />
                <span>{shortLabel}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
