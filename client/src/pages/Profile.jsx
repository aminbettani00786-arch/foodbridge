import { useNavigate } from 'react-router-dom';
import { Hash, LogOut, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import {
  AppShell,
  Button,
  Card,
  StatusBadge,
  useToast,
} from '../components/index.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const handleLogout = () => {
    logout();
    toast.info('You have been signed out.', 'Signed Out');
    navigate('/login');
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-2xl">
        <div className="mb-6">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#4C9A57]">
            Organization Account
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#1B1B18] sm:text-4xl">
            Profile
          </h1>
          <p className="mt-1 text-sm text-[#57564E]">
            Your FoodBridge organization details and role permissions.
          </p>
        </div>

        <Card variant="elevated" padding="lg">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5DEC9] pb-6">
            <div className="flex items-center gap-4">
              <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#1F3D2B] font-display text-xl font-bold text-[#FAF5EA]">
                {user?.name?.slice(0, 2).toUpperCase() || 'FB'}
              </span>
              <div>
                <h2 className="font-display text-xl font-semibold text-[#1B1B18]">
                  {user?.name}
                </h2>
                <p className="mt-0.5 inline-flex items-center gap-1.5 text-sm text-[#57564E]">
                  <Mail aria-hidden="true" className="h-3.5 w-3.5" />
                  {user?.email}
                </p>
              </div>
            </div>
            <StatusBadge
              status={user?.role === 'donor' ? 'available' : 'claimed'}
              label={user?.role === 'donor' ? 'Donor Account' : 'Receiver Account'}
              showIcon={false}
            />
          </div>

          <dl className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="rounded-2xl border border-[#E5DEC9] bg-[#FAF5EA]/70 p-4">
              <dt className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#57564E]">
                <ShieldCheck aria-hidden="true" className="h-3.5 w-3.5 text-[#4C9A57]" />
                Role
              </dt>
              <dd className="mt-1.5 capitalize text-sm font-semibold text-[#1B1B18]">
                {user?.role}
              </dd>
            </div>
            <div className="rounded-2xl border border-[#E5DEC9] bg-[#FAF5EA]/70 p-4">
              <dt className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#57564E]">
                <MapPin aria-hidden="true" className="h-3.5 w-3.5 text-[#4C9A57]" />
                Neighborhood / Area
              </dt>
              <dd className="mt-1.5 text-sm font-semibold text-[#1B1B18]">
                {user?.area || 'Not specified'}
              </dd>
            </div>
            <div className="rounded-2xl border border-[#E5DEC9] bg-[#FAF5EA]/70 p-4">
              <dt className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#57564E]">
                <Phone aria-hidden="true" className="h-3.5 w-3.5 text-[#4C9A57]" />
                Phone
              </dt>
              <dd className="mt-1.5 text-sm font-semibold text-[#1B1B18]">
                {user?.phone || 'Not specified'}
              </dd>
            </div>
            <div className="rounded-2xl border border-[#E5DEC9] bg-[#FAF5EA]/70 p-4">
              <dt className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#57564E]">
                <Hash aria-hidden="true" className="h-3.5 w-3.5 text-[#4C9A57]" />
                User ID
              </dt>
              <dd className="mt-1.5 font-mono text-sm font-semibold text-[#1B1B18]">
                #{user?.id}
              </dd>
            </div>
          </dl>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#E5DEC9] pt-5">
            <Button variant="outline" to="/dashboard">
              Back to Dashboard
            </Button>
            <Button variant="danger" onClick={handleLogout}>
              <LogOut aria-hidden="true" className="h-4 w-4" />
              Log out
            </Button>
          </div>
        </Card>

        <Card variant="tinted" className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-lg font-semibold text-[#1B1B18]">
              Quick Workspace Links
            </h3>
            <p className="mt-0.5 text-xs text-[#57564E]">
              {user?.role === 'donor'
                ? 'Jump straight to managing your active surplus food listings.'
                : 'Discover urgent surplus nearby or check your active claims.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {user?.role === 'donor' ? (
              <Button variant="primary" size="sm" to="/my-listings">
                My Listings
              </Button>
            ) : (
              <>
                <Button variant="outline" size="sm" to="/my-claims">
                  My Claims
                </Button>
                <Button variant="primary" size="sm" to="/browse">
                  Browse Food
                </Button>
              </>
            )}
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
