import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Eye, EyeOff, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';
import axios from '../../api/axios';
import usePageTitle from '../../hooks/usePageTitle';
import AuthLayout from '../../components/auth/AuthLayout';

const ResetPassword = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const id = searchParams.get('id');
  const token = searchParams.get('token');
  usePageTitle('Reset Password');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!id || !token) {
      setError('Invalid or missing password reset link.');
    }
  }, [id, token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      setIsLoading(false);
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long');
      setIsLoading(false);
      return;
    }

    try {
      const response = await axios.post('/auth/reset-password', {
        id,
        token,
        newPassword: password,
      });

      setSuccess(true);
      toast.success(
        response.data.message || 'Password reset successfully! You can now log in.'
      );
      setTimeout(() => navigate('/login'), 3000);
    } catch (err) {
      setError(
        err.response?.data?.error || 'Something went wrong. The link might be expired.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const inputClasses =
    'h-12 w-full rounded-md border border-line bg-surface-deep px-4 pr-11 text-sm text-ink-primary placeholder:text-ink-muted transition-colors hover:border-line-strong focus:border-selection focus:outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:cursor-not-allowed disabled:opacity-50';

  return (
    <AuthLayout>
      <div className="w-full">
        {success ? (
          <div className="space-y-6">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/15 text-status-success">
              <CheckCircle2 size={24} />
            </div>

            <div>
              <h1 className="mb-2 text-3xl font-bold tracking-tight text-ink-primary md:text-4xl">
                Password updated
              </h1>
              <p className="text-sm text-ink-secondary">
                Your password has been reset successfully. Redirecting you to login...
              </p>
            </div>

            <Link
              to="/login"
              className="flex h-12 w-full items-center justify-center rounded-md bg-action text-sm font-bold text-action-ink transition-colors hover:bg-action-hover active:bg-action-active focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
            >
              Go to Login
            </Link>
          </div>
        ) : error && (!id || !token) ? (
          <div className="space-y-6">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-red-500/15 text-red-300">
              <AlertTriangle size={24} />
            </div>

            <div>
              <h1 className="mb-2 text-3xl font-bold tracking-tight text-ink-primary md:text-4xl">
                Invalid link
              </h1>
              <p className="text-sm text-ink-secondary">{error}</p>
            </div>

            <Link
              to="/login"
              className="flex h-12 w-full items-center justify-center rounded-md bg-action text-sm font-bold text-action-ink transition-colors hover:bg-action-hover active:bg-action-active focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
            >
              Return to Login
            </Link>
          </div>
        ) : (
          <>
            <h1 className="mb-2 text-3xl font-bold tracking-tight text-ink-primary md:text-4xl">
              Reset password
            </h1>
            <p className="mb-8 text-sm text-ink-secondary">
              Enter a new password for your account.
            </p>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-medium text-ink-primary">
                  New Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (error) setError('');
                    }}
                    required
                    disabled={isLoading}
                    className={inputClasses}
                    placeholder="Enter your new password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 rounded-sm text-ink-secondary transition-colors hover:text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus cursor-pointer"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-ink-primary">
                  Confirm New Password
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    name="confirmPassword"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (error) setError('');
                    }}
                    required
                    disabled={isLoading}
                    className={inputClasses}
                    placeholder="Confirm your new password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 rounded-sm text-ink-secondary transition-colors hover:text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus cursor-pointer"
                  >
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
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
                disabled={isLoading}
                className="mt-2 h-12 w-full rounded-md bg-action text-sm font-bold text-action-ink transition-colors hover:bg-action-hover active:bg-action-active focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
              >
                {isLoading ? 'Resetting...' : 'Reset Password'}
              </button>
            </form>

            <div className="mt-8 text-center">
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 rounded-sm text-sm text-ink-secondary transition-colors hover:text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
              >
                <ArrowLeft size={15} />
                Back to login
              </Link>
            </div>
          </>
        )}
      </div>
    </AuthLayout>
  );
};

export default ResetPassword;
