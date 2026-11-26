import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import usePageTitle from '../../hooks/usePageTitle';
import AuthLayout from '../../components/auth/AuthLayout';
import useSteamPopup from '../../hooks/useSteamPopup';
import SteamIcon from '../../assets/steam-icon.svg?react';

const Register = () => {
  const navigate = useNavigate();
  const { register } = useAuth();

  usePageTitle('Sign Up');

  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    username: '',
    agreeTerms: false,
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Steam se abre en una ventana emergente para no salir de esta página
  const { start: startSteamSignup, isWaiting: isSteamWaiting } = useSteamPopup({
    onError: setError,
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    if (error) setError('');
  };

  const handleSteamSignup = () => {
    setError('');
    startSteamSignup();
  };

  const handleStep1Submit = (e) => {
    e.preventDefault();
    setError('');

    if (!formData.email || !formData.password) {
      setError('Please fill in all fields');
      return;
    }

    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }

    setStep(2);
  };

  const handleStep2Submit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.username.trim()) {
      setError('Please choose a username');
      return;
    }

    if (formData.username.trim().length < 3) {
      setError('Username must be at least 3 characters');
      return;
    }

    if (formData.username.trim().length > 15) {
      setError('Username cannot exceed 15 characters');
      return;
    }

    if (!formData.agreeTerms) {
      setError('You must agree to the Terms and Privacy Policy');
      return;
    }

    setIsLoading(true);

    const result = await register(
      formData.username.trim(),
      formData.email.trim(),
      formData.password
    );

    if (result.success) {
      const redirect = sessionStorage.getItem('redirectAfterLogin');
      sessionStorage.removeItem('redirectAfterLogin');

      const isRelative = (url) => url && url.startsWith('/') && !url.startsWith('//');

      if (isRelative(redirect)) {
        navigate(redirect);
      } else {
        navigate('/');
      }
    } else {
      setError(result.error);
    }

    setIsLoading(false);
  };

  return (
    <AuthLayout>
      <div className="w-full">
        {/* Step indicator */}
        <div className="mb-6 flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span
              className={`h-1 w-8 rounded-full transition-colors ${step >= 1 ? 'bg-selection' : 'bg-surface-elevated'
                }`}
            />
            <span
              className={`h-1 w-8 rounded-full transition-colors ${step >= 2 ? 'bg-selection' : 'bg-surface-elevated'
                }`}
            />
          </div>
          <span className="text-xs font-medium text-ink-secondary">
            Step {step} of 2
          </span>
        </div>

        {step === 1 ? (
          <>
            <h1 className="mb-2 text-3xl font-bold tracking-tight text-ink-primary md:text-4xl">
              Create your account
            </h1>
            <p className="mb-8 text-sm text-ink-secondary">
              Start with Steam or your email and password.
            </p>

            <form onSubmit={handleStep1Submit} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-medium text-ink-primary">
                  Email
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="h-12 w-full rounded-md border border-line bg-surface-deep px-4 text-sm text-ink-primary placeholder:text-ink-muted transition-colors hover:border-line-strong focus:border-selection focus:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                  placeholder="you@email.com"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-ink-primary">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    minLength={8}
                    className="h-12 w-full rounded-md border border-line bg-surface-deep px-4 pr-11 text-sm text-ink-primary placeholder:text-ink-muted transition-colors hover:border-line-strong focus:border-selection focus:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                    placeholder="At least 8 characters"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 rounded-sm text-ink-secondary transition-colors hover:text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="rounded-md border border-red-400/25 bg-red-500/12 px-4 py-2.5 text-xs text-red-300">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="mt-2 h-12 w-full rounded-md bg-action text-sm font-bold text-action-ink transition-colors hover:bg-action-hover active:bg-action-active focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
              >
                Continue
              </button>
            </form>

            {/* Divider */}
            <div className="relative my-6 flex items-center">
              <div className="grow border-t border-line" />
              <span className="px-3 text-xs uppercase tracking-wider text-ink-muted">
                or
              </span>
              <div className="grow border-t border-line" />
            </div>

            <button
              type="button"
              onClick={handleSteamSignup}
              disabled={isSteamWaiting}
              className="flex h-12 w-full items-center justify-center gap-2.5 rounded-md border border-line bg-[#171a21] text-sm font-semibold text-ink-primary transition-colors hover:border-line-strong hover:bg-[#1f242e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:cursor-not-allowed disabled:opacity-50"
            >
              <SteamIcon className="h-5 w-5 fill-[#00adee]" />
              {isSteamWaiting ? 'Waiting for Steam...' : 'Continue with Steam'}
            </button>
            {isSteamWaiting && (
              <p className="mt-2 text-center text-xs text-ink-secondary">
                Finish signing in on the Steam window.
              </p>
            )}
          </>
        ) : (
          <>
            <h1 className="mb-2 text-3xl font-bold tracking-tight text-ink-primary md:text-4xl">
              Pick a username
            </h1>
            <p className="mb-8 text-sm text-ink-secondary">
              This is how you'll appear in Stackd.
            </p>

            <form onSubmit={handleStep2Submit} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-medium text-ink-primary">
                  Username
                </label>
                <input
                  type="text"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  required
                  maxLength={15}
                  disabled={isLoading}
                  className="h-12 w-full rounded-md border border-line bg-surface-deep px-4 text-sm text-ink-primary placeholder:text-ink-muted transition-colors hover:border-line-strong focus:border-selection focus:outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:cursor-not-allowed disabled:opacity-50"
                  placeholder="Choose a username"
                />
                <p className="mt-2 text-xs text-ink-secondary">
                  3 to 15 characters. Letters, numbers and underscores.
                </p>
              </div>

              <div className="pt-1">
                <label className="flex cursor-pointer select-none items-center gap-3">
                  <input
                    type="checkbox"
                    name="agreeTerms"
                    checked={formData.agreeTerms}
                    onChange={handleChange}
                    className="h-4 w-4 rounded-sm border-line-strong bg-surface-deep accent-selection focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                  />
                  <span className="text-xs text-ink-secondary">
                    I agree to the{' '}
                    <Link
                      to="/terms"
                      target="_blank"
                      className="rounded-sm font-medium text-action transition-colors hover:text-action-hover hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                    >
                      Terms
                    </Link>{' '}
                    and{' '}
                    <Link
                      to="/privacy"
                      target="_blank"
                      className="rounded-sm font-medium text-action transition-colors hover:text-action-hover hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                    >
                      Privacy Policy
                    </Link>
                  </span>
                </label>
              </div>

              {error && (
                <div className="rounded-md border border-red-400/25 bg-red-500/12 px-4 py-2.5 text-xs text-red-300">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="mt-2 h-12 w-full rounded-md bg-action text-sm font-bold text-action-ink transition-colors hover:bg-action-hover active:bg-action-active focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isLoading ? 'Creating account...' : 'Create account'}
              </button>

              <div className="pt-2 text-center">
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setStep(1);
                  }}
                  className="rounded-sm text-xs text-ink-secondary transition-colors hover:text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                >
                  Back
                </button>
              </div>
            </form>
          </>
        )}

        <div className="mt-8 space-y-4 text-center">
          <p className="text-sm text-ink-secondary">
            Already have an account?{' '}
            <Link
              to="/login"
              className="rounded-sm font-medium text-action transition-colors hover:text-action-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
            >
              Log in
            </Link>
          </p>

          <div>
            <Link
              to="/"
              className="inline-block rounded-sm text-xs text-ink-muted transition-colors hover:text-ink-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
            >
              Continue as guest
            </Link>
          </div>
        </div>
      </div>
    </AuthLayout>
  );
};

export default Register;