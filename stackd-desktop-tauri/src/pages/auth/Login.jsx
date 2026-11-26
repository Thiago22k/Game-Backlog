import { useEffect, useRef, useState } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import usePageTitle from '../../hooks/usePageTitle';
import AuthLayout from '../../components/auth/AuthLayout';
import useSteamPopup, { STEAM_AUTH_ERRORS } from '../../hooks/useSteamPopup';
import SteamIcon from '../../assets/steam-icon.svg?react';

const Login = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { login } = useAuth();
  const handledSteamError = useRef(false);

  usePageTitle('Sign In');

  const [formData, setFormData] = useState({
    identifier: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Steam se abre en una ventana emergente para no salir de esta página
  const { start: startSteamLogin, isWaiting: isSteamWaiting } = useSteamPopup({
    onError: setError,
  });

  // Respaldo: si el popup fue bloqueado, Steam vuelve aquí con ?steam=<código>
  useEffect(() => {
    const steamResult = searchParams.get('steam');
    if (!steamResult || handledSteamError.current) return;
    handledSteamError.current = true;

    setError(STEAM_AUTH_ERRORS[steamResult] || STEAM_AUTH_ERRORS.error);

    const next = new URLSearchParams(searchParams);
    next.delete('steam');
    setSearchParams(next, { replace: true });
  }, [searchParams, setSearchParams]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    if (error) setError('');
  };

  const handleSteamLogin = () => {
    setError('');
    startSteamLogin();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    const result = await login(formData.identifier, formData.password);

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
        <h1 className="mb-2 text-3xl font-bold tracking-tight text-ink-primary md:text-4xl">
          Welcome back
        </h1>
        <p className="mb-8 text-sm text-ink-secondary">
          Log in to pick up where you left off.
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Identifier Input */}
          <div>
            <label className="mb-2 block text-sm font-medium text-ink-primary">
              Username / Email
            </label>
            <input
              type="text"
              name="identifier"
              value={formData.identifier}
              onChange={handleChange}
              required
              disabled={isLoading}
              className="h-12 w-full rounded-md border border-line bg-surface-deep px-4 text-sm text-ink-primary placeholder:text-ink-muted transition-colors hover:border-line-strong focus:border-selection focus:outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:cursor-not-allowed disabled:opacity-50"
              placeholder="Enter your username or email"
            />
          </div>

          {/* Password Input */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="text-sm font-medium text-ink-primary">
                Password
              </label>
              <Link
                to="/forgot-password"
                className="rounded-sm text-xs text-ink-secondary transition-colors hover:text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
                disabled={isLoading}
                className="h-12 w-full rounded-md border border-line bg-surface-deep px-4 pr-11 text-sm text-ink-primary placeholder:text-ink-muted transition-colors hover:border-line-strong focus:border-selection focus:outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:cursor-not-allowed disabled:opacity-50"
                placeholder="Enter your password"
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

          {/* Error Message */}
          {error && (
            <div className="rounded-md border border-red-400/25 bg-red-500/12 px-4 py-2.5 text-xs text-red-300">
              {error}
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="mt-2 h-12 w-full rounded-md bg-action text-sm font-bold text-action-ink transition-colors hover:bg-action-hover active:bg-action-active focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isLoading ? 'Logging in...' : 'Log in'}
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

        {/* Continue with Steam */}
        <button
          type="button"
          onClick={handleSteamLogin}
          disabled={isLoading || isSteamWaiting}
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

        {/* Footer navigation */}
        <div className="mt-8 space-y-4 text-center">
          <p className="text-sm text-ink-secondary">
            Don't have an account?{' '}
            <Link
              to="/register"
              className="rounded-sm font-medium text-action transition-colors hover:text-action-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
            >
              Sign up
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

export default Login;