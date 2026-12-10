import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, HandHeart, Quote, Store } from 'lucide-react';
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

const ROLE_OPTIONS = [
  {
    value: 'donor',
    title: 'Donor',
    description: 'Post surplus food from your kitchen or market',
    Icon: Store,
  },
  {
    value: 'receiver',
    title: 'Receiver',
    description: 'Claim fresh pickups for your pantry or shelter',
    Icon: HandHeart,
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
    <div className="grid min-h-screen grid-cols-1 bg-[#FAF5EA] text-[#1B1B18] lg:grid-cols-12">
      {/* Left Split Photo & Quote */}
      <aside className="relative hidden overflow-hidden bg-[#1F3D2B] lg:col-span-5 lg:flex lg:flex-col lg:justify-between lg:p-10">
        <FoodImage
          src={HERO_PHOTOS.bakery.src}
          alt={HERO_PHOTOS.bakery.alt}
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

        <div className="relative z-10 max-w-md">
          <Quote aria-hidden="true" className="h-8 w-8 text-[#F2A33A]" />
          <blockquote className="mt-4 font-display text-2xl leading-snug font-medium text-[#FAF5EA]">
            &ldquo;Seeing live expiry countdowns helps our drivers prioritize
            urgent pickups and serve warm meals the same night.&rdquo;
          </blockquote>
          <p className="mt-5 text-sm font-medium text-[#FAF5EA]/80">
            Marcus Thorne · Eastside Community Kitchen
          </p>
        </div>
      </aside>

      {/* Right Split Form */}
      <main className="bg-grain flex flex-col justify-center px-4 py-10 sm:px-8 lg:col-span-7 lg:px-14">
        <div className="mx-auto w-full max-w-lg">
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
              src={HERO_PHOTOS.bakery.src}
              alt={HERO_PHOTOS.bakery.alt}
              fallbackColor="#1F3D2B"
              className="h-32 w-full"
            />
            <div className="absolute inset-0 flex items-end bg-gradient-to-t from-[#162B1E]/85 via-[#1F3D2B]/25 to-transparent p-4">
              <p className="font-display text-sm font-medium text-[#FAF5EA]">
                Join kitchens &amp; pantries rescuing local surplus daily.
              </p>
            </div>
          </div>

          <div className="mb-6">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#4C9A57]">
              Join the Network
            </p>
            <h1 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-[#1B1B18] sm:text-4xl">
              Create your account
            </h1>
            <p className="mt-2 text-sm text-[#57564E]">
              Choose whether you are donating surplus food or claiming pickups.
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
              <fieldset>
                <legend className="text-sm font-medium text-[#1B1B18]">
                  Select your role{' '}
                  <span aria-hidden="true" className="text-[#E4572E]">
                    *
                  </span>
                </legend>
                <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {ROLE_OPTIONS.map((option) => {
                    const selected = form.role === option.value;
                    const Icon = option.Icon;
                    return (
                      <label
                        key={option.value}
                        className={`flex cursor-pointer items-start gap-3 rounded-2xl border-2 p-3.5 transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-[#1F3D2B] ${
                          selected
                            ? 'border-[#1F3D2B] bg-[#4C9A57]/10'
                            : 'border-[#DFD4BC] bg-[#FFFDF8] hover:border-[#B6AC96]'
                        }`}
                      >
                        <input
                          type="radio"
                          name="role"
                          value={option.value}
                          checked={selected}
                          onChange={(e) => updateField('role', e.target.value)}
                          className="mt-1 h-4 w-4 accent-[#1F3D2B]"
                        />
                        <div>
                          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B1B18]">
                            <Icon aria-hidden="true" className="h-4 w-4 text-[#4C9A57]" />
                            {option.title}
                          </span>
                          <span className="mt-0.5 block text-xs leading-relaxed text-[#57564E]">
                            {option.description}
                          </span>
                        </div>
                      </label>
                    );
                  })}
                </div>
                {fieldErrors.role ? (
                  <p role="alert" className="mt-1.5 text-xs font-medium text-[#B83B17]">
                    {fieldErrors.role}
                  </p>
                ) : null}
              </fieldset>

              <Input
                floating
                label="Full name or organization"
                id="signup-name"
                name="name"
                autoComplete="name"
                enterKeyHint="next"
                required
                value={form.name}
                error={fieldErrors.name}
                onChange={(e) => updateField('name', e.target.value)}
              />

              <Input
                floating
                label="Email address"
                id="signup-email"
                name="email"
                type="email"
                autoComplete="username"
                spellCheck="false"
                enterKeyHint="next"
                required
                value={form.email}
                error={fieldErrors.email}
                onChange={(e) => updateField('email', e.target.value)}
              />

              <Input
                floating
                label="Password"
                id="signup-password"
                name="password"
                type="password"
                autoComplete="new-password"
                enterKeyHint="next"
                hint="At least 6 characters."
                required
                minLength={6}
                value={form.password}
                error={fieldErrors.password}
                onChange={(e) => updateField('password', e.target.value)}
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  floating
                  label="Phone number"
                  id="signup-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  enterKeyHint="next"
                  value={form.phone}
                  error={fieldErrors.phone}
                  onChange={(e) => updateField('phone', e.target.value)}
                />

                <Input
                  floating
                  label="Neighborhood / Area"
                  id="signup-area"
                  name="area"
                  enterKeyHint="done"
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

            <p className="mt-6 text-center text-sm text-[#57564E]">
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-semibold text-[#1F3D2B] underline decoration-[#4C9A57] decoration-2 underline-offset-4 hover:text-[#4C9A57]"
              >
                Sign in
              </Link>
            </p>
          </Card>
        </div>
      </main>
    </div>
  );
}
