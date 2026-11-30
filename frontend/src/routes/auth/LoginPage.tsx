import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAppDispatch } from '@/store/hooks';
import { setCredentials } from '@/store/slices/authSlice';
import { useLoginMutation } from '@/store/api/apiSlice';
import { Zap, Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';

export default function LoginPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [login, { isLoading }] = useLoginMutation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const result = await login({ email, password }).unwrap();
      dispatch(setCredentials(result));
      navigate('/workspace');
    } catch {
      toast.error('Invalid email or password');
    }
  };

  // Dev bypass for local development
  const handleDevLogin = () => {
    dispatch(setCredentials({
      user: { id: 'dev', email: 'dev@synapse.local', name: 'Developer', createdAt: new Date().toISOString() },
      token: 'dev-token',
    }));
    navigate('/workspace');
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'var(--bg)' }}>
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-3" style={{ background: 'var(--accent)' }}>
            <Zap size={22} style={{ color: 'var(--bg)' }} strokeWidth={2.5} />
          </div>
          <h1 className="font-display text-xl font-semibold" style={{ color: 'var(--text)' }}>Welcome back</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--muted)' }}>Sign in to your SYNAPSE workspace</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label mb-1.5 block">Email</label>
            <input type="email" className="input" placeholder="you@example.com"
              value={email} onChange={e => setEmail(e.target.value)} required autoFocus />
          </div>
          <div>
            <label className="label mb-1.5 block">Password</label>
            <div className="relative">
              <input type={showPw ? 'text' : 'password'} className="input pr-10"
                placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} required />
              <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2"
                onClick={() => setShowPw(!showPw)} aria-label={showPw ? 'Hide password' : 'Show password'}>
                {showPw ? <EyeOff size={15} style={{ color: 'var(--muted)' }} /> : <Eye size={15} style={{ color: 'var(--muted)' }} />}
              </button>
            </div>
          </div>

          <button type="submit" className="btn-primary w-full" disabled={isLoading}>
            {isLoading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        {/* Dev login (shown in dev mode) */}
        {import.meta.env.DEV && (
          <div className="mt-4">
            <div className="divider relative">
              <span className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 text-xs px-2" style={{ background: 'var(--bg)', color: 'var(--muted)' }}>or</span>
            </div>
            <button className="btn-secondary w-full mt-4" onClick={handleDevLogin}>
              Continue as Developer (Dev Mode)
            </button>
          </div>
        )}

        <p className="text-center text-sm mt-6" style={{ color: 'var(--muted)' }}>
          Don't have an account?{' '}
          <Link to="/register" className="font-medium" style={{ color: 'var(--accent)' }}>Create one</Link>
        </p>
      </div>
    </div>
  );
}

