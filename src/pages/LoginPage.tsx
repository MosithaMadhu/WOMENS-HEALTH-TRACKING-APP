import { useState, type FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { loginUser } from '../lib/localStore';
import { mapAuthError, useAuth } from '../contexts/AuthContext';
import { ContentCard } from '../components/ContentCard';

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = loginUser(email, password);
      login(user);
      navigate('/dashboard');
    } catch (err: unknown) {
      const code = (err as { message?: string }).message ?? '';
      setError(mapAuthError(code));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-lavender flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <h1 className="text-3xl font-semibold text-center text-purple-700 mb-2">NEEL</h1>
        <p className="text-center text-purple-400 mb-6 text-sm">Nurturing Energy for Evolving Lives</p>
        <ContentCard>
          <h2 className="text-xl font-semibold text-gray-700 mb-5">Sign in</h2>
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <label htmlFor="email" className="text-sm text-gray-600 font-medium">Email</label>
              <input id="email" type="email" autoComplete="email" required value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="rounded-card border border-purple-200 bg-lavender/40 px-4 py-2.5 text-sm text-gray-700 outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-200 transition duration-200"
                placeholder="you@example.com" />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="password" className="text-sm text-gray-600 font-medium">Password</label>
              <input id="password" type="password" autoComplete="current-password" required
                value={password} onChange={(e) => setPassword(e.target.value)}
                className="rounded-card border border-purple-200 bg-lavender/40 px-4 py-2.5 text-sm text-gray-700 outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-200 transition duration-200"
                placeholder="••••••••" />
            </div>
            {error && <p role="alert" className="text-sm text-rose-500 bg-blush/50 rounded-lg px-3 py-2">{error}</p>}
            <button type="submit" disabled={loading}
              className="mt-1 rounded-card bg-purple-400 hover:bg-purple-500 disabled:opacity-60 text-white font-medium py-2.5 transition duration-200 hover:scale-[1.02] active:scale-[0.98]">
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
          <p className="mt-5 text-center text-sm text-gray-500">
            New here?{' '}
            <Link to="/register" className="text-purple-500 hover:underline font-medium">Create an account</Link>
          </p>
        </ContentCard>
      </div>
    </div>
  );
}
