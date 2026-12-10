import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Quote } from 'lucide-react';
import {
  Button,
  Card,
  FoodBridgeLogo,
  FoodImage,
  Input,
  useToast,
} from '../components/index.js';
import { useAuth } from '../context/AuthContext.jsx';
import { HERO_PHOTOS } from '../utils/foodImages.js';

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
    <div className="grid min-h-screen grid-cols-1 bg-[#FAF5EA] text-[#1B1B18] lg:grid-cols-12">
      {/* Left Split Photo & Quote */}
      <aside className="relative hidden overflow-hidden bg-[#1F3D2B] lg:col-span-6 lg:flex lg:flex-col lg:justify-between lg:p-10">
        <FoodImage
          src={HERO_PHOTOS.primary.src}
          alt={HERO_PHOTOS.primary.alt}
          fallbackColor="#1F3D2B"
          fetchPriority="high"
          className="absolute inset-0 h-full w-full"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#162B1E]/95 via-[#1F3D2B]/45 to-[#162B1E]/65"
        />

        <div className="relative z-10">
          <Link
            to="/"
            className="inline-flex items-center gap-3 rounded-2xl text-[#FAF5EA] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F2A33A]"
          >
            <FoodBridgeLogo className="h-10 w-10" />
            <span className="font-display text-2xl font-bold tracking-tight">
              FoodBridge
            </span>
          </Link>
        </div>

        <div className="relative z-10 max-w-lg">
          <Quote aria-hidden="true" className="h-8 w-8 text-[#F2A33A]" />
          <blockquote className="mt-4 font-display text-2xl leading-snug font-medium text-[#FAF5EA] xl:text-3xl">
            &ldquo;The difference between food waste and a shared meal is simply
            thirty minutes of local clarity.&rdquo;
          </blockquote>
          <p className="mt-5 text-sm font-medium text-[#FAF5EA]/80">
            Elena Vance · Golden Crust Bakery, Midtown
          </p>
        </div>
      </aside>

      {/* Right Split Form */}
      <main className="bg-grain flex flex-col justify-center px-4 py-10 sm:px-8 lg:col-span-6 lg:px-14">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-6 flex items-center justify-between">
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-lg text-sm font-semibold text-[#1F3D2B] hover:text-[#4C9A57] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F3D2B]"
            >
              <ArrowLeft aria-hidden="true" className="h-4 w-4" />
              Back to FoodBridge
            </Link>
            <div className="lg:hidden">
              <FoodBridgeLogo className="h-8 w-8" />
            </div>
          </div>

          <div className="relative mb-6 overflow-hidden rounded-[20px] border border-[#E5DEC9] shadow-editorial lg:hidden">
            <FoodImage
              src={HERO_PHOTOS.primary.src}
              alt={HERO_PHOTOS.primary.alt}
              fallbackColor="#1F3D2B"
              className="h-32 w-full"
            />
            <div className="absolute inset-0 flex items-end bg-gradient-to-t from-[#162B1E]/85 via-[#1F3D2B]/25 to-transparent p-4">
              <p className="font-display text-sm font-medium text-[#FAF5EA]">
                &ldquo;Thirty minutes of clarity turns surplus into shared meals.&rdquo;
              </p>
            </div>
          </div>

          <div className="mb-6">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#4C9A57]">
              Welcome Back
            </p>
            <h1 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-[#1B1B18] sm:text-4xl">
              Sign in to your kitchen
            </h1>
            <p className="mt-2 text-sm text-[#57564E]">
              Access your donor listings or receiver pickup queue.
            </p>
          </div>

          <Card variant="elevated" padding="lg">
            {serverError ? (
              <div
                role="alert"
                className="mb-5 rounded-2xl border border-[#E4572E]/35 bg-[#E4572E]/10 px-4 py-3 text-sm font-medium text-[#B83B17]"
              >
                {serverError}
              </div>
            ) : null}

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <Input
                floating
                label="Email address"
                id="login-email"
                name="email"
                type="email"
                autoComplete="username"
                spellCheck="false"
                enterKeyHint="next"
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
                floating
                label="Password"
                id="login-password"
                name="password"
                type="password"
                autoComplete="current-password"
                enterKeyHint="done"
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

            <div className="mt-6 border-t border-[#E5DEC9] pt-5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#57564E]">
                Quick Demo Accounts (password123)
              </p>
              <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => fillDemo('donor1@surplusfood.local')}
                >
                  Donor Demo
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => fillDemo('receiver1@surplusfood.local')}
                >
                  Receiver Demo
                </Button>
              </div>
            </div>

            <p className="mt-6 text-center text-sm text-[#57564E]">
              New to FoodBridge?{' '}
              <Link
                to="/signup"
                className="font-semibold text-[#1F3D2B] underline decoration-[#4C9A57] decoration-2 underline-offset-4 hover:text-[#4C9A57]"
              >
                Create an account
              </Link>
            </p>
          </Card>
        </div>
      </main>
    </div>
  );
}
