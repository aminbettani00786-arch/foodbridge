import { useNavigate } from 'react-router-dom';
import {
  Button,
  Card,
  Navbar,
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
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar />

      <main className="mx-auto max-w-2xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
            Account Profile
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Your FoodBridge organization details and role permissions.
          </p>
        </div>

        <Card variant="elevated" padding="lg">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
            <div>
              <h2 className="text-xl font-semibold text-slate-950">
                {user?.name}
              </h2>
              <p className="mt-0.5 text-sm text-slate-500">{user?.email}</p>
            </div>
            <StatusBadge
              status={user?.role === 'donor' ? 'available' : 'claimed'}
              label={user?.role === 'donor' ? 'Donor Account' : 'Receiver Account'}
              showDot={false}
            />
          </div>

          <dl className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Role
              </dt>
              <dd className="mt-1 capitalize text-sm font-medium text-slate-900">
                {user?.role}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Neighborhood / Area
              </dt>
              <dd className="mt-1 text-sm font-medium text-slate-900">
                {user?.area || 'Not specified'}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Phone
              </dt>
              <dd className="mt-1 text-sm font-medium text-slate-900">
                {user?.phone || 'Not specified'}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                User ID
              </dt>
              <dd className="mt-1 font-mono text-sm text-slate-900">
                #{user?.id}
              </dd>
            </div>
          </dl>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
            <Button variant="outline" to="/dashboard">
              Back to Dashboard
            </Button>
            <Button variant="danger" onClick={handleLogout}>
              Log out
            </Button>
          </div>
        </Card>
      </main>
    </div>
  );
}
