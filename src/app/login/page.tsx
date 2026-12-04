'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useDispatch, useSelector } from 'react-redux';
import { signIn, useSession } from 'next-auth/react';
import { AppDispatch, RootState } from '@/store/store';
import { loginUser, socialLoginUser } from '@/store/slices/authSlice';

function GoogleIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.275c0-.85-.075-1.675-.215-2.475H12v4.685h6.445c-.28 1.495-1.125 2.765-2.395 3.615v3.005h3.875c2.265-2.085 3.565-5.155 3.565-8.83z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.955-1.075 7.94-2.905l-3.875-3.005c-1.075.72-2.45 1.145-4.065 1.145-3.125 0-5.77-2.11-6.715-4.945H1.28v3.1C3.255 21.31 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.285 14.29c-.24-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29v-3.1H1.28C.465 8.235 0 10.065 0 12s.465 3.765 1.28 5.39l4.005-3.1z"
      />
      <path
        fill="#EA4335"
        d="M12 4.765c1.76 0 3.34.605 4.585 1.795l3.44-3.44C17.95 1.185 15.235 0 12 0 7.31 0 3.255 2.69 1.28 6.61l4.005 3.1c.945-2.835 3.59-4.945 6.715-4.945z"
      />
    </svg>
  );
}

function FacebookIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.41c0-3.025 1.792-4.697 4.533-4.697 1.312 0 2.686.236 2.686.236v2.97h-1.513c-1.491 0-1.956.93-1.956 1.886v2.268h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z" />
    </svg>
  );
}

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [socialLoading, setSocialLoading] = useState<'google' | 'facebook' | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const syncedRef = useRef(false);

  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session, status } = useSession();
  const { isAuthenticated, user, loading, error } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    const authError = searchParams.get('error');
    if (authError && !localError) {
      setLocalError(
        authError === 'OAuthAccountNotLinked'
          ? 'This email is already registered with another sign-in method.'
          : 'OAuth sign-in failed. Please try again.'
      );
    }
  }, [searchParams, localError]);

  useEffect(() => {
    if (isAuthenticated && !socialLoading) {
      router.replace(user?.isAdmin ? '/admin' : '/');
    }
  }, [isAuthenticated, user, socialLoading, router]);

  useEffect(() => {
    const syncOAuthWithBackend = async () => {
      const s = session as any;
      if (status !== 'authenticated' || !s?.provider || isAuthenticated || syncedRef.current) {
        return;
      }

      const provider = s.provider as 'google' | 'facebook';
      const idToken = typeof s.idToken === 'string' && s.idToken.trim() ? s.idToken : null;
      const accessToken =
        typeof s.accessToken === 'string' && s.accessToken.trim() ? s.accessToken : null;

      if (provider === 'google' && !idToken) {
        return;
      }
      if (provider === 'facebook' && !accessToken) {
        return;
      }

      syncedRef.current = true;
      setLocalError(null);
      setSocialLoading(provider);

      const resultAction = await dispatch(
        socialLoginUser({
          provider,
          idToken,
          accessToken,
        })
      );

      setSocialLoading(null);

      if (socialLoginUser.fulfilled.match(resultAction)) {
        const loggedInUser = resultAction.payload.user;
        router.replace(loggedInUser.isAdmin ? '/admin' : '/');
      } else {
        syncedRef.current = false;
        setLocalError(
          (resultAction.payload as string) || 'Social login failed. Please try again.'
        );
      }
    };

    syncOAuthWithBackend();
  }, [session, status, isAuthenticated, dispatch, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    const resultAction = await dispatch(loginUser({ email, password }));

    if (loginUser.fulfilled.match(resultAction)) {
      const loggedInUser = resultAction.payload.user;
      if (loggedInUser.isAdmin) {
        router.replace('/admin');
      } else {
        router.replace('/');
      }
    }
  };

  const handleOAuthClick = async (provider: 'google' | 'facebook') => {
    setLocalError(null);
    syncedRef.current = false;
    setSocialLoading(provider);
    await signIn(provider, { callbackUrl: '/login' });
  };

  const isBusy = loading || Boolean(socialLoading);
  const displayError = localError || error;

  return (
    <div className="relative flex items-center justify-center min-h-[82vh] px-4 py-12 overflow-hidden">
      {/* Ambient tactical glow */}
      <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-64 w-64 rounded-full bg-amber-500/10 blur-3xl" />

      <div className="relative w-full max-w-md">
        {/* Top tactical accent bar */}
        <div className="h-1 w-full rounded-t-xl bg-gradient-to-r from-transparent via-amber-500 to-transparent" />

        <form
          onSubmit={handleSubmit}
          className="military-card rounded-b-xl rounded-t-none border border-gray-800/90 bg-[#0d1322]/95 backdrop-blur-md p-7 sm:p-8 shadow-2xl shadow-black/60 space-y-5"
        >
          {/* Header */}
          <div className="text-center space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-amber-500/30 bg-amber-500/10 text-amber-400 text-[10px] font-mono uppercase tracking-[0.2em]">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse" />
              Command Access
            </div>
            <h2 className="text-2xl font-black text-white uppercase tracking-wider">
              Operator <span className="text-amber-500">Login</span>
            </h2>
            <p className="text-xs text-gray-400">
              Sign in to access saved briefings, maps, and archive intelligence.
            </p>
          </div>

          {/* Error Alert */}
          {displayError && (
            <div className="flex items-start gap-2.5 p-3.5 bg-red-950/50 border border-red-800/80 text-red-300 text-xs font-mono rounded-lg">
              <span className="mt-0.5 text-red-400 font-bold">!</span>
              <span>{displayError}</span>
            </div>
          )}

          {/* Email Field */}
          <div className="space-y-1.5">
            <label
              htmlFor="login-email"
              className="block text-[11px] font-mono uppercase tracking-wider text-gray-400"
            >
              Email Address
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-gray-500">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </span>
              <input
                id="login-email"
                type="email"
                placeholder="commander@battletheory.net"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full bg-[#080c16] border border-gray-800 hover:border-gray-700 rounded-lg pl-10 pr-3.5 py-3 text-sm text-gray-100 placeholder-gray-600 transition-colors focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/40"
              />
            </div>
          </div>

          {/* Password Field */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="login-password"
                className="block text-[11px] font-mono uppercase tracking-wider text-gray-400"
              >
                Password
              </label>
            </div>
            <div className="relative">
              <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-gray-500">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </span>
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full bg-[#080c16] border border-gray-800 hover:border-gray-700 rounded-lg pl-10 pr-11 py-3 text-sm text-gray-100 placeholder-gray-600 transition-colors focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/40"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute inset-y-0 right-3 flex items-center text-gray-500 hover:text-amber-400 transition-colors"
              >
                {showPassword ? (
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                  </svg>
                ) : (
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {/* Primary Submit Button */}
          <button
            type="submit"
            disabled={isBusy}
            className="w-full flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-400 active:scale-[0.99] disabled:opacity-60 disabled:pointer-events-none text-black font-extrabold py-3 px-4 rounded-lg shadow-lg shadow-amber-500/20 transition-all text-xs uppercase tracking-widest cursor-pointer"
          >
            {loading ? (
              <>
                <span className="h-4 w-4 rounded-full border-2 border-black/30 border-t-black animate-spin" />
                <span>Authenticating...</span>
              </>
            ) : (
              <span>Access Archive</span>
            )}
          </button>

          {/* Divider */}
          <div className="relative py-1">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-800" />
            </div>
            <div className="relative flex justify-center text-[10px] uppercase font-mono tracking-widest">
              <span className="bg-[#0d1322] px-3 text-gray-500">Or continue with</span>
            </div>
          </div>

          {/* OAuth Social Button Kit */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Google Button */}
            <button
              type="button"
              disabled={isBusy}
              onClick={() => handleOAuthClick('google')}
              className="group w-full flex items-center justify-center gap-2.5 bg-white hover:bg-gray-100 active:scale-[0.99] disabled:opacity-60 disabled:pointer-events-none text-gray-900 font-bold py-2.5 px-4 rounded-lg border border-gray-200 shadow-sm transition-all text-xs tracking-wide cursor-pointer"
            >
              {socialLoading === 'google' ? (
                <>
                  <span className="h-4 w-4 rounded-full border-2 border-gray-300 border-t-gray-900 animate-spin" />
                  <span>Connecting...</span>
                </>
              ) : (
                <>
                  <GoogleIcon className="w-4 h-4 shrink-0 transition-transform group-hover:scale-105" />
                  <span>Google</span>
                </>
              )}
            </button>

            {/* Facebook Button */}
            <button
              type="button"
              disabled={isBusy}
              onClick={() => handleOAuthClick('facebook')}
              className="group w-full flex items-center justify-center gap-2.5 bg-[#1877F2] hover:bg-[#166FE5] active:scale-[0.99] disabled:opacity-60 disabled:pointer-events-none text-white font-bold py-2.5 px-4 rounded-lg shadow-sm shadow-blue-600/25 transition-all text-xs tracking-wide cursor-pointer"
            >
              {socialLoading === 'facebook' ? (
                <>
                  <span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  <span>Connecting...</span>
                </>
              ) : (
                <>
                  <FacebookIcon className="w-4 h-4 shrink-0 transition-transform group-hover:scale-105" />
                  <span>Facebook</span>
                </>
              )}
            </button>
          </div>

          {/* Footer Link */}
          <div className="pt-2 border-t border-gray-800/70 text-center text-xs text-gray-400">
            Don&apos;t have an account?{' '}
            <Link
              href="/register"
              className="text-amber-500 hover:text-amber-400 font-semibold hover:underline transition-colors"
            >
              Register Here
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}