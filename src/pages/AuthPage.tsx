import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import supabase from '../lib/supabase';
import { signInWithGoogle } from '../lib/googleAuth';
import { useAuth } from '../contexts/AuthContext';
import { useStore } from '../contexts/StoreContext';

export function AuthPage() {
  const { user, isAdmin } = useAuth();
  const { showToast } = useStore();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      navigate(isAdmin ? '/admin' : '/account', { replace: true });
    }
  }, [user, isAdmin, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || password.length < 6) {
      setError('Please enter a valid email and a password of at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'signup') {
        const { error: err } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { data: { full_name: fullName.trim() } },
        });
        if (err) throw err;
        showToast('Account created! Welcome to Hayaas.');
      } else {
        const { error: err } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (err) throw err;
        showToast('Signed in successfully');
      }
    } catch (err) {
      setError((err as Error).message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (demoEmail: string, demoPass: string) => {
    setMode('login');
    setEmail(demoEmail);
    setPassword(demoPass);
    setError('');
  };

  return (
    <div className="min-h-[82vh] bg-[#FAF7F2] py-14 px-5 flex items-center justify-center">
      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-12 bg-white border border-[#E6DDD0] shadow-[0_12px_45px_rgba(37,37,37,0.05)] overflow-hidden">
        {/* Editorial Left Image */}
        <div className="hidden md:block md:col-span-5 relative bg-[#F4EFE7]">
          <img
            src="/images/brand-story.webp"
            alt="Hayaas Jewellery"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#252525]/70 via-transparent to-transparent flex flex-col justify-end p-8 text-[#F4EFE7]">
            <p className="text-[10px] uppercase tracking-[0.26em] text-[#D8C5A5]">Member Access</p>
            <p className="font-serif text-3xl mt-1 leading-tight">
              Your curated jewellery box, saved in one place.
            </p>
          </div>
        </div>

        {/* Form Side */}
        <div className="md:col-span-7 p-7 sm:p-11 flex flex-col justify-center">
          <div className="mb-7">
            <p className="text-[10px] uppercase tracking-[0.26em] text-[#A58B68]">Hayaas Account</p>
            <h1 className="font-serif text-4xl text-[#252525] mt-1">
              {mode === 'login' ? 'Welcome Back' : 'Create Account'}
            </h1>
          </div>

          <div className="flex border-b border-[#ECE4D8] mb-6 text-[11px] uppercase tracking-[0.2em]">
            <button
              type="button"
              onClick={() => { setMode('login'); setError(''); }}
              className={`pb-3 mr-6 border-b-2 transition-colors ${
                mode === 'login'
                  ? 'border-[#252525] text-[#252525] font-medium'
                  : 'border-transparent text-[#8A7152]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => { setMode('signup'); setError(''); }}
              className={`pb-3 border-b-2 transition-colors ${
                mode === 'signup'
                  ? 'border-[#252525] text-[#252525] font-medium'
                  : 'border-transparent text-[#8A7152]'
              }`}
            >
              Register
            </button>
          </div>

          {error && (
            <div className="mb-5 p-3.5 bg-[#F6EAEA] border border-[#E0BDBD] text-xs text-[#8B3A3A]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <div>
                <label className="block text-[10px] uppercase tracking-[0.18em] text-[#6A6258] mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Sana Tariq"
                  className="w-full border border-[#E2D7C5] px-3.5 py-2.5 text-sm outline-none focus:border-[#A58B68]"
                />
              </div>
            )}

            <div>
              <label className="block text-[10px] uppercase tracking-[0.18em] text-[#6A6258] mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full border border-[#E2D7C5] px-3.5 py-2.5 text-sm outline-none focus:border-[#A58B68]"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-[0.18em] text-[#6A6258] mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full border border-[#E2D7C5] px-3.5 py-2.5 text-sm outline-none focus:border-[#A58B68]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-[#252525] text-[#F4EFE7] text-[11px] uppercase tracking-[0.22em] hover:bg-[#A58B68] disabled:opacity-60 transition-colors"
            >
              {loading ? 'Please wait…' : mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          <div className="my-5 flex items-center gap-3 text-[10px] uppercase tracking-[0.2em] text-[#A8A095]">
            <span className="flex-1 h-px bg-[#ECE4D8]" />
            <span>or</span>
            <span className="flex-1 h-px bg-[#ECE4D8]" />
          </div>

          <button
            type="button"
            onClick={() => signInWithGoogle('Hayaas Jewellery Collection')}
            className="w-full py-3 border border-[#D8C5A5] text-[#252525] text-xs font-medium hover:bg-[#FAF7F2] transition-colors flex items-center justify-center gap-2.5"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            Continue with Google
          </button>

          {/* Subtle quick demo credentials for preview */}
          <div className="mt-7 p-3.5 bg-[#FAF7F2] border border-[#E6DDD0] text-[11px] text-[#6A6258] space-y-2">
            <p className="uppercase tracking-[0.18em] text-[#8A7152] text-[10px]">Demo Accounts</p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => fillDemo('sana@hayaas.pk', 'HayaasDemo2026!')}
                className="px-2.5 py-1 bg-white border border-[#D8C5A5] text-[#252525] hover:border-[#252525] transition-colors"
              >
                Customer Demo
              </button>
              <button
                type="button"
                onClick={() => fillDemo('admin@hayaas.pk', 'HayaasAdmin2026!')}
                className="px-2.5 py-1 bg-white border border-[#D8C5A5] text-[#252525] hover:border-[#252525] transition-colors"
              >
                Admin Demo
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
