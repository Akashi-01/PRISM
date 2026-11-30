import { NavLink, Link, useNavigate } from 'react-router-dom'
import logo from '../assets/logo.png'
import { useAuth } from '../context/AuthContext'
import { Zap, Clock, BarChart3, LogOut, Menu, X, Sparkles } from 'lucide-react'
import { useState } from 'react'

const navItems = [
  { to: '/', label: 'New Prompt', icon: Zap, end: true },
  { to: '/history', label: 'History', icon: Clock },
  { to: '/evaluation', label: 'Evaluation', icon: BarChart3 },
]

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <nav className="sticky top-0 z-50 border-b border-white/10 bg-[#0d1222]/85 backdrop-blur-2xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8 h-16">
        {/* Logo & Brand */}
        <Link to="/" className="flex items-center gap-3 group">
          <div className="relative flex items-center justify-center">
            {/* Ambient refraction aura behind logo */}
            <div className="absolute -inset-1 rounded-full bg-gradient-to-r from-violet-500/40 via-cyan-400/30 to-pink-500/40 opacity-70 blur-sm group-hover:opacity-100 transition-opacity" />
            <img
              src={logo}
              alt="PRISM logo"
              className="relative h-9 w-auto object-contain drop-shadow-[0_2px_8px_rgba(139,92,246,0.3)] transition-transform group-hover:scale-105"
            />
          </div>
          <span className="hidden sm:flex flex-col leading-tight">
            <span className="text-lg font-black tracking-wider text-white flex items-center gap-1.5">
              <span>PRISM</span>
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee]" />
            </span>
            <span className="text-[10px] uppercase tracking-[0.22em] text-slate-400 font-semibold">
              AI Prompt Compiler
            </span>
          </span>
        </Link>

        {/* Desktop Nav Items */}
        <div className="hidden md:flex items-center gap-1.5">
          {user ? (
            <>
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-all duration-200 ${
                      isActive
                        ? 'bg-gradient-to-r from-violet-500/25 to-indigo-500/25 text-white border border-violet-400/40 shadow-sm shadow-violet-500/20 font-semibold'
                        : 'text-slate-300 hover:text-white hover:bg-white/5 border border-transparent'
                    }`
                  }
                >
                  <item.icon size={16} className="text-violet-400" />
                  {item.label}
                </NavLink>
              ))}

              <div className="ml-3 h-6 w-px bg-white/10" />

              <span
                className="ml-3 hidden lg:block max-w-[8rem] truncate text-sm font-medium text-slate-300"
                title={user.email}
              >
                {user.name}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="ml-2 flex items-center gap-1.5 rounded-xl border border-transparent px-3 py-2 text-sm font-medium text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 hover:border-rose-500/20 transition-all duration-200"
              >
                <LogOut size={15} />
                <span className="hidden lg:inline">Log out</span>
              </button>
            </>
          ) : (
            <>
              <NavLink
                to="/login"
                className={({ isActive }) =>
                  `rounded-xl px-4 py-2 text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-violet-500/20 text-white border border-violet-400/40'
                      : 'text-slate-300 hover:text-white hover:bg-white/5'
                  }`
                }
              >
                Log in
              </NavLink>
              <NavLink
                to="/register"
                className={({ isActive }) =>
                  `rounded-xl px-4 py-2 text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-violet-500/20 text-white border border-violet-400/40'
                      : 'text-slate-300 hover:text-white hover:bg-white/5'
                  }`
                }
              >
                Sign up
              </NavLink>
            </>
          )}
        </div>

        {/* Mobile toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="md:hidden rounded-xl border border-white/10 p-2 text-slate-300 hover:bg-white/5 transition-colors"
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Luminous Prism Refraction Border */}
      <div className="prism-line w-full opacity-80" />

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-white/10 bg-[#0d1222]/98 backdrop-blur-2xl animate-fade-in">
          <div className="px-4 py-4 space-y-1">
            {user ? (
              <>
                {navItems.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all ${
                        isActive
                          ? 'bg-violet-500/20 text-white border border-violet-400/30'
                          : 'text-slate-300 hover:text-white hover:bg-white/5'
                      }`
                    }
                  >
                    <item.icon size={18} className="text-violet-400" />
                    {item.label}
                  </NavLink>
                ))}
                <div className="my-2 h-px bg-white/10" />
                <div className="flex items-center justify-between px-4 py-2">
                  <span className="text-sm text-slate-300 truncate">{user.name}</span>
                  <button
                    type="button"
                    onClick={() => { handleLogout(); setMobileOpen(false); }}
                    className="flex items-center gap-1.5 text-sm font-medium text-rose-400 hover:text-rose-300 transition-colors"
                  >
                    <LogOut size={15} />
                    Log out
                  </button>
                </div>
              </>
            ) : (
              <>
                <NavLink
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-xl px-4 py-3 text-sm font-medium text-slate-300 hover:text-white hover:bg-white/5 transition-all"
                >
                  Log in
                </NavLink>
                <NavLink
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-xl px-4 py-3 text-sm font-medium text-slate-300 hover:text-white hover:bg-white/5 transition-all"
                >
                  Sign up
                </NavLink>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}
