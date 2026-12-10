import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import {
  Button,
  Card,
  Input,
  Navbar,
  useToast,
} from '../components/index.js';
import { useAuth } from '../context/AuthContext.jsx';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Login() {
  const { login, isAuthenticated } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ email: '', password: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const redirectTo = location.state?.from?.pathname || '/dashboard';

  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  const validate = () => {
    const errors = {};
    if (!EMAIL_REGEX.test(form.email.trim())) {
      errors.email = 'Enter a valid email address.';
    }
    if (!form.password) {
      errors.password = 'Enter your password.';
    }
    return errors;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError('');

    const errors = validate();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const user = await login({
        email: form.email.trim(),
        password: form.password,
      });
      toast.success(`Welcome back, ${user.name}.`, 'Signed In');
      navigate(redirectTo, { replace: true });
    } catch (error) {
      setServerError(error.message || 'Invalid email or password.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (email) => {
    setForm({ email, password: 'password123' });
    setFieldErrors({});
    setServerError('');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar />

      <main className="mx-auto flex max-w-md flex-col justify-center px-4 py-12 sm:px-6 sm:py-16">
        <div className="mb-6 text-center">
          <h1 className="text-3xl font-bold tracking-tight text-slate-950">
            Sign in to FoodBridge
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Access your donor listings or receiver pickup queue.
          </p>
        </div>

        <Card variant="elevated" padding="lg">
          {serverError ? (
            <div
              role="alert"
              className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800"
            >
              {serverError}
            </div>
          ) : null}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <Input
              label="Email address"
              id="login-email"
              name="email"
              type="email"
              autoComplete="username"
              spellCheck="false"
              enterKeyHint="next"
              placeholder="you@organization.org"
              required
              value={form.email}
              error={fieldErrors.email}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, email: e.target.value }));
                if (fieldErrors.email) {
                  setFieldErrors((prev) => ({ ...prev, email: undefined }));
                }
              }}
            />

            <Input
              label="Password"
              id="login-password"
              name="password"
              type="password"
              autoComplete="current-password"
              enterKeyHint="done"
              placeholder="Enter your password"
              required
              value={form.password}
              error={fieldErrors.password}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, password: e.target.value }));
                if (fieldErrors.password) {
                  setFieldErrors((prev) => ({ ...prev, password: undefined }));
                }
              }}
            />

            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={submitting}
              className="mt-2 w-full"
            >
              Sign In
            </Button>
          </form>

          <div className="mt-6 border-t border-slate-100 pt-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Quick Demo Accounts (password123)
            </p>
            <div className="mt-2.5 grid grid-cols-2 gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => fillDemo('donor1@surplusfood.local')}
              >
                Use Donor Demo
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => fillDemo('receiver1@surplusfood.local')}
              >
                Use Receiver Demo
              </Button>
            </div>
          </div>

          <p className="mt-6 text-center text-sm text-slate-600">
            New to FoodBridge?{' '}
            <Link
              to="/signup"
              className="font-semibold text-emerald-700 hover:text-emerald-800 hover:underline"
            >
              Create an account
            </Link>
          </p>
        </Card>
      </main>
    </div>
  );
}
