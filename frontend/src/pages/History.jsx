import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { listPrompts, getErrorMessage } from '../api/prompts'
import Spinner from '../components/Spinner'
import ErrorBanner from '../components/ErrorBanner'
import TokenSavingsChart from '../components/TokenSavingsChart'
import { History as HistoryIcon, ArrowUpRight, Zap, Coins, TrendingDown } from 'lucide-react'

const badge = (pct) =>
    pct > 0
        ? { text: 'Compressed', cls: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300' }
        : { text: 'Expanded for clarity', cls: 'border-amber-500/40 bg-amber-500/15 text-amber-300' }

export default function History() {
    const navigate = useNavigate()
    const [runs, setRuns] = useState(null)
    const [error, setError] = useState('')

    useEffect(() => {
        let cancelled = false

        listPrompts()
            .then((res) => { if (!cancelled) setRuns(res) })
            .catch((err) => {
                if (cancelled) return
                setError(getErrorMessage(err, 'Could not load history'))
            })

        return () => { cancelled = true }
    }, [])

    if (error) return <ErrorBanner message={error} />
    if (!runs) return <Spinner label="Loading prompt run history…" />

    if (runs.length === 0) {
        return (
            <div className="glass p-12 text-center max-w-lg mx-auto animate-fade-in space-y-4">
                <HistoryIcon className="h-12 w-12 text-violet-400 mx-auto opacity-80" />
                <h3 className="text-xl font-bold text-white">No prompt runs recorded</h3>
                <p className="text-sm text-slate-300">Start compiling and optimizing your prompts with PRISM.</p>
                <div>
                    <Link to="/" className="btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold">
                        <Zap size={15} />
                        Optimize your first prompt
                    </Link>
                </div>
            </div>
        )
    }

    const totalSaved = runs.reduce(
        (sum, r) => sum + (r.tokensSaved ?? r.tokensBefore - r.tokensAfter),
        0
    )

    const longRuns = runs.filter((r) => r.tokensBefore > 100)
    const avgLong = longRuns.length
        ? (longRuns.reduce((s, r) => s + Number(r.percentSaved ?? 0), 0) / longRuns.length).toFixed(1)
        : null

    return (
        <div className="space-y-7 animate-fade-in pb-16">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Prompt History</h1>
                    <p className="text-xs sm:text-sm text-slate-300 mt-1">Review compiled prompts, token analytics and historical revisions.</p>
                </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="glass p-6 flex items-center justify-between">
                    <div>
                        <p className="text-xs uppercase tracking-wider text-slate-400 font-bold">Total Runs</p>
                        <p className="mt-1 text-3xl font-black text-white font-mono">{runs.length}</p>
                    </div>
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-500/20 border border-violet-500/30">
                        <HistoryIcon className="h-6 w-6 text-violet-300" />
                    </div>
                </div>

                <div className="glass p-6 flex items-center justify-between">
                    <div>
                        <p className="text-xs uppercase tracking-wider text-slate-400 font-bold">Total tokens saved</p>
                        <p className="mt-1 text-3xl font-black text-white font-mono">{totalSaved.toLocaleString()}</p>
                    </div>
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-500/20 border border-cyan-500/30">
                        <Coins className="h-6 w-6 text-cyan-300" />
                    </div>
                </div>

                <div className="glass p-6 border-emerald-500/30 bg-gradient-to-br from-surface-card to-emerald-950/20 flex items-center justify-between">
                    <div>
                        <p className="text-xs uppercase tracking-wider text-emerald-300 font-bold">
                            Long-prompt savings (&gt;100 tok)
                        </p>
                        <p className="mt-1 text-3xl font-black text-emerald-300 font-mono">
                            {avgLong !== null ? `${avgLong}%` : '—'}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-300">n = {longRuns.length} runs</p>
                    </div>
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/20 border border-emerald-500/40">
                        <TrendingDown className="h-6 w-6 text-emerald-300" />
                    </div>
                </div>
            </div>

            {/* Chart */}
            <TokenSavingsChart runs={runs} />

            {/* Runs Table */}
            <div className="glass overflow-hidden shadow-elevated">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-white/10 bg-surface-raised/80 text-[11px] uppercase tracking-wider text-slate-300 font-bold">
                            <tr>
                                <th className="px-6 py-4">Run</th>
                                <th className="px-6 py-4">Prompt</th>
                                <th className="px-6 py-4 text-right">Before</th>
                                <th className="px-6 py-4 text-right">After</th>
                                <th className="px-6 py-4 text-right">Saved</th>
                                <th className="px-6 py-4">Date</th>
                                <th className="px-6 py-4 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/8">
                            {runs.map((r, idx) => {
                                const percent = Number(r.percentSaved ?? 0)
                                const b = badge(percent)
                                const runNumber = runs.length - idx
                                return (
                                    <tr
                                        key={r.id}
                                        onClick={() => navigate(`/results/${r.id}`)}
                                        className="cursor-pointer hover:bg-white/5 transition-colors group"
                                    >
                                        <td className="px-6 py-4.5 font-bold text-violet-300">
                                            #{runNumber}
                                        </td>
                                        <td className="max-w-xs md:max-w-md truncate px-6 py-4.5 text-slate-200 group-hover:text-white transition-colors" title={r.rawPrompt}>
                                            {r.rawPrompt}
                                        </td>
                                        <td className="px-6 py-4.5 text-right font-mono text-slate-400">{r.tokensBefore}</td>
                                        <td className="px-6 py-4.5 text-right font-mono text-white font-semibold">{r.tokensAfter}</td>
                                        <td className="whitespace-nowrap px-6 py-4.5 text-right">
                                            <span className={`font-bold font-mono ${percent > 0 ? 'text-emerald-300' : 'text-amber-300'}`}>
                                                {percent.toFixed(1)}%
                                            </span>
                                            <span className={`ml-2.5 hidden lg:inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${b.cls}`}>
                                                {b.text}
                                            </span>
                                        </td>
                                        <td className="whitespace-nowrap px-6 py-4.5 text-xs text-slate-400">
                                            {new Date(r.createdAt).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4.5 text-right">
                                            <Link
                                                to={`/results/${r.id}`}
                                                onClick={(e) => e.stopPropagation()}
                                                className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-surface-raised px-3 py-1.5 text-xs font-semibold text-slate-200 hover:text-white hover:border-violet-400/50 hover:bg-violet-500/20 transition-all"
                                            >
                                                <span>View</span>
                                                <ArrowUpRight size={13} />
                                            </Link>
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}
