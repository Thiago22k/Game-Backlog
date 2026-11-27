import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, MailCheck } from 'lucide-react';
import axios from '../../api/axios';
import usePageTitle from '../../hooks/usePageTitle';
import AuthLayout from '../../components/auth/AuthLayout';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  usePageTitle('Forgot Password');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const response = await axios.post('/auth/forgot-password', { email });
      setSuccess(true);
      toast.success(
        response.data.message ||
          'If an account with that email exists, we sent you a password reset link.'
      );
    } catch (err) {
      const msg = err.response?.data?.error || 'Something went wrong. Please try again.';
      setError(msg);
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div className="w-full">
        {success ? (
          <div className="space-y-6">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/15 text-status-success">
              <MailCheck size={24} />
            </div>

            <div>
              <h1 className="mb-2 text-3xl font-bold tracking-tight text-ink-primary md:text-4xl">
                Check your inbox
              </h1>
              <p className="text-sm text-ink-secondary">
                If an account exists with{' '}
                <span className="font-medium text-ink-primary">{email}</span>, we've sent
                a password reset link.
              </p>
            </div>

            <Link
              to="/login"
              className="flex h-12 w-full items-center justify-center gap-2 rounded-md bg-action text-sm font-bold text-action-ink transition-colors hover:bg-action-hover active:bg-action-active focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
            >
              Return to Login
            </Link>
          </div>
        ) : (
          <>
            <h1 className="mb-2 text-3xl font-bold tracking-tight text-ink-primary md:text-4xl">
              Forgot password?
            </h1>
            <p className="mb-8 text-sm text-ink-secondary">
              Enter your email address and we'll send you a link to reset your password.
            </p>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-medium text-ink-primary">
                  Email Address
                </label>
                <input
                  type="email"
                  name="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError('');
                  }}
                  required
                  disabled={isLoading}
                  className="h-12 w-full rounded-md border border-line bg-surface-deep px-4 text-sm text-ink-primary placeholder:text-ink-muted transition-colors hover:border-line-strong focus:border-selection focus:outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:cursor-not-allowed disabled:opacity-50"
                  placeholder="Enter your email"
                />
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
                {isLoading ? 'Sending...' : 'Send Reset Link'}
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

export default ForgotPassword;
