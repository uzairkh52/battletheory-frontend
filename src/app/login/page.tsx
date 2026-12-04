'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useDispatch, useSelector } from 'react-redux';
import { signIn, useSession } from 'next-auth/react';
import { AppDispatch, RootState } from '@/store/store';
import { loginUser, socialLoginUser } from '@/store/slices/authSlice';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [socialLoading, setSocialLoading] = useState<'google' | 'facebook' | null>(null);
  const syncedRef = useRef(false);

  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const { data: session, status } = useSession();
  const { isAuthenticated, user, loading, error } = useSelector((state: RootState) => state.auth);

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

      syncedRef.current = true;
      setSocialLoading(s.provider);

      const resultAction = await dispatch(
        socialLoginUser({
          provider: s.provider,
          idToken: s.idToken,
          accessToken: s.accessToken,
        })
      );

      setSocialLoading(null);

      if (socialLoginUser.fulfilled.match(resultAction)) {
        const loggedInUser = resultAction.payload.user;
        router.replace(loggedInUser.isAdmin ? '/admin' : '/');
      } else {
        syncedRef.current = false;
      }
    };

    syncOAuthWithBackend();
  }, [session, status, isAuthenticated, dispatch, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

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
    setSocialLoading(provider);
    await signIn(provider, { callbackUrl: '/login' });
  };

  const isBusy = loading || Boolean(socialLoading);

  return (
    <div className="flex items-center justify-center min-h-[70vh]">
      <form onSubmit={handleSubmit} className="military-card p-8 w-full max-w-md space-y-4">
        <h2 className="text-xl font-black text-amber-500 uppercase tracking-widest text-center">
          User Login
        </h2>

        {error && (
          <div className="p-3 bg-red-900/30 border border-red-800 text-red-400 text-xs font-mono rounded">
            {error}
          </div>
        )}

        <div>
          <label className="block text-xs font-mono text-gray-400 mb-1">EMAIL ADDRESS</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full bg-[#0b0f19] border border-gray-800 rounded p-3 text-sm text-gray-200 focus:outline-none focus:border-amber-500"
          />
        </div>

        <div>
          <label className="block text-xs font-mono text-gray-400 mb-1">PASSWORD</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full bg-[#0b0f19] border border-gray-800 rounded p-3 text-sm text-gray-200 focus:outline-none focus:border-amber-500"
          />
        </div>

        <button
          type="submit"
          disabled={isBusy}
          className="w-full bg-amber-500 hover:bg-amber-600 disabled:opacity-60 text-black font-bold py-3 rounded transition-colors text-sm uppercase tracking-wider"
        >
          {loading ? 'Authenticating...' : 'Login'}
        </button>

        <div className="relative py-2">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-800" />
          </div>
          <div className="relative flex justify-center text-[11px] uppercase font-mono">
            <span className="bg-[#111827] px-2 text-gray-500">Or continue with</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            disabled={isBusy}
            onClick={() => handleOAuthClick('google')}
            className="w-full bg-white hover:bg-gray-100 disabled:opacity-60 text-black font-bold py-2.5 px-3 rounded transition-colors text-xs uppercase tracking-wider"
          >
            {socialLoading === 'google' ? 'Connecting...' : 'Google'}
          </button>

          <button
            type="button"
            disabled={isBusy}
            onClick={() => handleOAuthClick('facebook')}
            className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white font-bold py-2.5 px-3 rounded transition-colors text-xs uppercase tracking-wider"
          >
            {socialLoading === 'facebook' ? 'Connecting...' : 'Facebook'}
          </button>
        </div>

        <div className="text-center text-xs text-gray-400 mt-4">
          Don&apos;t have an account?{' '}
          <Link href="/register" className="text-amber-500 hover:underline">
            Register Here
          </Link>
        </div>
      </form>
    </div>
  );
}