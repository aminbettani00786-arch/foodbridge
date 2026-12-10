import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Button,
  Card,
  Input,
  Navbar,
  useToast,
} from '../components/index.js';
import { useAuth } from '../context/AuthContext.jsx';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const ROLE_OPTIONS = [
  {
    value: 'donor',
    title: 'Donor',
    description: 'Restaurants, bakeries & grocers posting surplus food',
  },
  {
    value: 'receiver',
    title: 'Receiver',
    description: 'Shelters, pantries & kitchens claiming food pickups',
  },
];

export default function Signup() {
  const { signup, isAuthenticated } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const initialRole =
    searchParams.get('role') === 'receiver' ? 'receiver' : 'donor';

  const [form, setForm] = useState({
    role: initialRole,
    name: '',
    email: '',
    password: '',
    phone: '',
    area: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const validate = () => {
    const errors = {};
    if (!form.name.trim()) {
      errors.name = 'Full name or organization name is required.';
    }
    if (!EMAIL_REGEX.test(form.email.trim())) {
      errors.email = 'Enter a valid email address.';
    }
    if (form.password.length < 6) {
      errors.password = 'Password must be at least 6 characters long.';
    }
    if (!['donor', 'receiver'].includes(form.role)) {
      errors.role = 'Please select a role.';
    }
    if (!form.area.trim()) {
      errors.area = 'Neighborhood / area is required.';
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
      const user = await signup({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role,
        phone: form.phone.trim(),
        area: form.area.trim(),
      });
      toast.success(
        `Account created for ${user.name}.`,
        'Welcome to FoodBridge'
      );
      navigate('/dashboard', { replace: true });
    } catch (error) {
      setServerError(error.message || 'Unable to create account.');
    } finally {
      setSubmitting(false);
    }
  };

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar />

      <main className="mx-auto flex max-w-xl flex-col justify-center px-4 py-10 sm:px-6 sm:py-14">
        <div className="mb-6 text-center">
          <h1 className="text-3xl font-bold tracking-tight text-slate-950">
            Create your FoodBridge account
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Choose whether you are donating surplus food or receiving pickups.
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

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <fieldset>
              <legend className="text-sm font-medium text-slate-800">
                Select your role{' '}
                <span aria-hidden="true" className="text-rose-600">
                  *
                </span>
              </legend>
              <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {ROLE_OPTIONS.map((option) => {
                  const selected = form.role === option.value;
                  return (
                    <label
                      key={option.value}
                      className={`flex cursor-pointer items-start gap-3 rounded-xl border-2 p-3.5 transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-emerald-700 ${
                        selected
                          ? 'border-emerald-600 bg-emerald-50/70'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name="role"
                        value={option.value}
                        checked={selected}
                        onChange={(e) => updateField('role', e.target.value)}
                        className="mt-1 h-4 w-4 accent-emerald-700"
                      />
                      <div>
                        <span className="block text-sm font-semibold text-slate-950">
                          {option.title}
                        </span>
                        <span className="mt-0.5 block text-xs leading-relaxed text-slate-600">
                          {option.description}
                        </span>
                      </div>
                    </label>
                  );
                })}
              </div>
              {fieldErrors.role ? (
                <p role="alert" className="mt-1.5 text-xs font-medium text-rose-700">
                  {fieldErrors.role}
                </p>
              ) : null}
            </fieldset>

            <Input
              label="Full name or organization"
              id="signup-name"
              name="name"
              autoComplete="name"
              enterKeyHint="next"
              placeholder={
                form.role === 'donor'
                  ? 'e.g. Green Hearth Bistro'
                  : 'e.g. Eastside Community Kitchen'
              }
              required
              value={form.name}
              error={fieldErrors.name}
              onChange={(e) => updateField('name', e.target.value)}
            />

            <Input
              label="Email address"
              id="signup-email"
              name="email"
              type="email"
              autoComplete="username"
              spellCheck="false"
              enterKeyHint="next"
              placeholder="contact@organization.org"
              required
              value={form.email}
              error={fieldErrors.email}
              onChange={(e) => updateField('email', e.target.value)}
            />

            <Input
              label="Password"
              id="signup-password"
              name="password"
              type="password"
              autoComplete="new-password"
              enterKeyHint="next"
              hint="At least 6 characters."
              placeholder="Create a password"
              required
              minLength={6}
              value={form.password}
              error={fieldErrors.password}
              onChange={(e) => updateField('password', e.target.value)}
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Phone number"
                id="signup-phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                enterKeyHint="next"
                placeholder="+1-555-0199"
                value={form.phone}
                error={fieldErrors.phone}
                onChange={(e) => updateField('phone', e.target.value)}
              />

              <Input
                label="Neighborhood / Area"
                id="signup-area"
                name="area"
                enterKeyHint="done"
                placeholder="e.g. Downtown, Midtown"
                required
                value={form.area}
                error={fieldErrors.area}
                onChange={(e) => updateField('area', e.target.value)}
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={submitting}
              className="w-full"
            >
              Create Account
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-semibold text-emerald-700 hover:text-emerald-800 hover:underline"
            >
              Sign in
            </Link>
          </p>
        </Card>
      </main>
    </div>
  );
}
