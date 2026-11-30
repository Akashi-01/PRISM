import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getErrorMessage } from '../api/prompts'
import ErrorBanner from '../components/ErrorBanner'
import { Sparkles, ArrowRight, User, Mail, Lock } from 'lucide-react'

export default function Register() {
  const { user, register } = useAuth()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  if (user) return <Navigate to="/" replace />

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (loading) return
    setLoading(true)
    setError('')
    try {
      await register(name.trim(), email.trim(), password)
    } catch (err) {
      setError(getErrorMessage(err, 'Could not create the account'))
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

        {/* Registration card */}
        <div className="glass p-8 sm:p-9 shadow-elevated">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-white">Create an account</h2>
            <p className="mt-1 text-sm text-slate-300">Runs and refinements will be saved to your profile.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label htmlFor="name" className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                Name
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  id="name"
                  type="text"
                  required
                  maxLength={100}
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={loading}
                  className="input-dark w-full pl-10 pr-4 py-3 text-sm"
                  placeholder="Your full name"
                />
              </div>
            </div>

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
                  minLength={8}
                  maxLength={72}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                  className="input-dark w-full pl-10 pr-4 py-3 text-sm"
                  placeholder="At least 8 characters"
                />
              </div>
            </div>

            <ErrorBanner message={error} />

            <button
              type="submit"
              disabled={loading || !name.trim() || !email.trim() || password.length < 8}
              className="btn-primary w-full py-3 text-sm font-semibold flex items-center justify-center gap-2 mt-2"
            >
              <span>{loading ? 'Creating account…' : 'Create account'}</span>
              {!loading && <ArrowRight size={16} />}
            </button>
          </form>
        </div>

        <p className="mt-6 text-center text-sm text-slate-300">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-violet-300 hover:text-white transition-colors underline underline-offset-4">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
