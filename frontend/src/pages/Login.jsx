import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getErrorMessage } from '../api/prompts'
import ErrorBanner from '../components/ErrorBanner'
import { Sparkles, ArrowRight, Mail, Lock } from 'lucide-react'

export default function Login() {
  const { user, login } = useAuth()
  const location = useLocation()
  const from = location.state?.from?.pathname ?? '/'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  if (user) return <Navigate to={from} replace />

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (loading) return
    setLoading(true)
    setError('')
    try {
      await login(email.trim(), password)
    } catch (err) {
      setError(getErrorMessage(err, 'Could not log in'))
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-[80vh] items-center justify-center px-4">
      <div className="w-full max-w-md animate-fade-in">
        {/* Brand hero */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500/25 to-cyan-500/20 border border-white/20 shadow-glow">
            <Sparkles className="h-7 w-7 text-violet-300" />
          </div>
          <h1 className="text-3xl font-black tracking-tight text-white flex items-center justify-center gap-1.5">
            <span>PRISM</span>
            <span className="h-2 w-2 rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee]" />
          </h1>
          <p className="mt-1 text-xs uppercase tracking-[0.2em] text-slate-300 font-semibold">AI Prompt Compiler</p>
          <div className="prism-line mx-auto mt-3 w-24" />
        </div>

        {/* Login card */}
        <div className="glass p-8 sm:p-9 shadow-elevated">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-white">Welcome back</h2>
            <p className="mt-1 text-sm text-slate-300">Log in to view and compile your prompt runs.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label htmlFor="email" className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                  className="input-dark w-full pl-10 pr-4 py-3 text-sm"
                  placeholder="you@example.com"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="password" className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  id="password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                  className="input-dark w-full pl-10 pr-4 py-3 text-sm"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <ErrorBanner message={error} />

            <button
              type="submit"
              disabled={loading || !email.trim() || !password}
              className="btn-primary w-full py-3 text-sm font-semibold flex items-center justify-center gap-2 mt-2"
            >
              <span>{loading ? 'Signing in…' : 'Sign in'}</span>
              {!loading && <ArrowRight size={16} />}
            </button>
          </form>
        </div>

        <p className="mt-6 text-center text-sm text-slate-300">
          New to PRISM?{' '}
          <Link to="/register" className="font-semibold text-violet-300 hover:text-white transition-colors underline underline-offset-4">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  )
}
