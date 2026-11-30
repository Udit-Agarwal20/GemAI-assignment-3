import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAppDispatch } from '@/store/hooks';
import { setCredentials } from '@/store/slices/authSlice';
import { useRegisterMutation } from '@/store/api/apiSlice';
import { Zap } from 'lucide-react';
import { toast } from 'sonner';

export default function RegisterPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [register, { isLoading }] = useRegisterMutation();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) { toast.error('Password must be at least 8 characters'); return; }
    try {
      const result = await register({ name, email, password }).unwrap();
      dispatch(setCredentials(result));
      navigate('/workspace');
    } catch (err: unknown) {
      toast.error('Registration failed. Email may already be in use.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'var(--bg)' }}>
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-3" style={{ background: 'var(--accent)' }}>
            <Zap size={22} style={{ color: 'var(--bg)' }} strokeWidth={2.5} />
          </div>
          <h1 className="font-display text-xl font-semibold" style={{ color: 'var(--text)' }}>Create account</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--muted)' }}>Start your intelligent learning journey</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label mb-1.5 block">Full Name</label>
            <input type="text" className="input" placeholder="Your name"
              value={name} onChange={e => setName(e.target.value)} required autoFocus />
          </div>
          <div>
            <label className="label mb-1.5 block">Email</label>
            <input type="email" className="input" placeholder="you@example.com"
              value={email} onChange={e => setEmail(e.target.value)} required />
          </div>
          <div>
            <label className="label mb-1.5 block">Password</label>
            <input type="password" className="input" placeholder="At least 8 characters"
              value={password} onChange={e => setPassword(e.target.value)} required minLength={8} />
          </div>
          <button type="submit" className="btn-primary w-full" disabled={isLoading}>
            {isLoading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p className="text-xs text-center mt-4" style={{ color: 'var(--muted)' }}>
          By creating an account you agree that document excerpts may be sent to your configured LLM provider for answer generation.
        </p>

        <p className="text-center text-sm mt-4" style={{ color: 'var(--muted)' }}>
          Already have an account?{' '}
          <Link to="/login" className="font-medium" style={{ color: 'var(--accent)' }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}

