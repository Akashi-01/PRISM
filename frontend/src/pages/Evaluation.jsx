import { useEffect, useState } from 'react'
import {
    ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
    ScatterChart, Scatter, ReferenceLine,
} from 'recharts'
import { getEvaluationOverview, getErrorMessage } from '../api/prompts'
import Spinner from '../components/Spinner'
import ErrorBanner from '../components/ErrorBanner'
import { BarChart3, TrendingUp, ShieldCheck, Scale, Users } from 'lucide-react'

const TAGS = ['verbose', 'redundant', 'structured', 'concise', 'vague']
const COLORS = ['#64748b', '#8b5cf6']
const pct = (v) => (v == null ? '—' : `${v}%`)

function StatCard({ label, value, hint, icon: Icon }) {
    return (
        <div className="glass p-6 flex flex-col justify-between shadow-sm">
            <div>
                <div className="flex items-center justify-between mb-2.5">
                    <p className="text-xs uppercase tracking-wider text-slate-400 font-bold">{label}</p>
                    {Icon && <Icon size={16} className="text-violet-400" />}
                </div>
                <p className="mt-1 text-2xl sm:text-3xl font-black text-white font-mono">{value}</p>
            </div>
            {hint && <p className="mt-2.5 text-[11px] text-slate-300 border-t border-white/10 pt-2">{hint}</p>}
        </div>
    )
}

function ChartCard({ title, subtitle, children }) {
    return (
        <div className="glass p-6 sm:p-7 shadow-elevated">
            <h2 className="text-base sm:text-lg font-bold text-white">{title}</h2>
            <p className="mb-4 text-xs sm:text-sm text-slate-300">{subtitle}</p>
            <div className="h-72">{children}</div>
        </div>
    )
}

export default function Evaluation() {
    const [data, setData] = useState(null)
    const [error, setError] = useState('')

    useEffect(() => {
        let cancelled = false
        getEvaluationOverview()
            .then((res) => { if (!cancelled) setData(res) })
            .catch((err) => {
                if (cancelled) return
                setError(getErrorMessage(err, 'Could not load evaluation results'))
            })
        return () => { cancelled = true }
    }, [])

    if (error) return <ErrorBanner message={error} />
    if (!data) return <Spinner label="Loading evaluation benchmarks…" />

    const exps = data.experiments
    if (exps.length === 0) {
        return (
            <div className="glass p-12 text-center max-w-lg mx-auto text-slate-300 space-y-2">
                <BarChart3 className="h-10 w-10 text-violet-400 mx-auto opacity-80" />
                <p className="text-base font-bold text-white">No evaluation experiments found</p>
                <p className="text-xs">Run one with <code className="rounded bg-surface-raised px-1.5 py-0.5 text-violet-300 font-mono">npm run experiment</code> in backend.</p>
            </div>
        )
    }

    const base = exps[0]
    const latest = exps[exps.length - 1]
    const compare = exps.length > 1
    const hint = (get) => (compare ? `${base.name}: ${get(base)}` : undefined)

    const tagData = (metric) =>
        TAGS.map((tag) => {
            const row = { tag }
            exps.forEach((e) => { row[e.name] = e.byTag.find((t) => t.tag === tag)?.[metric] ?? null })
            return row
        })

    return (
        <div className="space-y-7 animate-fade-in pb-16">
            <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Evaluation Benchmark</h1>
                <p className="text-xs sm:text-sm text-slate-300 mt-1">
                    The same {latest.overall.n} benchmark prompts, compiled before and after optimizer fixes. Scored by an LLM judge and calibrated with human reviews.
                </p>
            </div>

            {/* Benchmark KPI Grid */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard
                    label="Tokens saved (aggregate)"
                    value={pct(latest.overall.aggregateSavedPct)}
                    hint={hint((e) => pct(e.overall.aggregateSavedPct))}
                    icon={TrendingUp}
                />
                <StatCard
                    label="Tokens saved (median)"
                    value={pct(latest.overall.medianSavedPct)}
                    hint={hint((e) => pct(e.overall.medianSavedPct))}
                    icon={Scale}
                />
                <StatCard
                    label="Quality retention (judge)"
                    value={pct(latest.overall.retentionPct)}
                    hint={hint((e) => pct(e.overall.retentionPct))}
                    icon={ShieldCheck}
                />
                <StatCard
                    label="Judged quality losses"
                    value={`${latest.overall.losses} of ${latest.overall.n}`}
                    hint={hint((e) => `${e.overall.losses} of ${e.overall.n}`)}
                    icon={BarChart3}
                />
            </div>

            {/* Chart 1: Tokens saved by prompt style */}
            <ChartCard title="Tokens saved by prompt style" subtitle="Aggregate % saved across styles. Negative values denote structural expansions for vague prompts.">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={tagData('aggregateSavedPct')}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.08)" />
                        <XAxis dataKey="tag" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={{ stroke: 'rgba(255,255,255,0.12)' }} />
                        <YAxis unit="%" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={{ stroke: 'rgba(255,255,255,0.12)' }} />
                        <Tooltip
                            contentStyle={{ background: '#141b2e', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '0.75rem', fontSize: '12px' }}
                        />
                        <Legend wrapperStyle={{ fontSize: 12, paddingTop: 6 }} />
                        <ReferenceLine y={0} stroke="#64748b" />
                        {exps.map((e, i) => (
                            <Bar key={e.name} dataKey={e.name} fill={COLORS[Math.min(i, 1)]} radius={[4, 4, 0, 0]} />
                        ))}
                    </BarChart>
                </ResponsiveContainer>
            </ChartCard>

            {/* Chart 2: Quality retention by style */}
            <ChartCard title="Quality retention by prompt style" subtitle="Judge score of the optimized response as % of the original response.">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={tagData('retentionPct')}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.08)" />
                        <XAxis dataKey="tag" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={{ stroke: 'rgba(255,255,255,0.12)' }} />
                        <YAxis unit="%" domain={[60, 105]} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={{ stroke: 'rgba(255,255,255,0.12)' }} />
                        <Tooltip
                            contentStyle={{ background: '#141b2e', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '0.75rem', fontSize: '12px' }}
                        />
                        <Legend wrapperStyle={{ fontSize: 12, paddingTop: 6 }} />
                        {exps.map((e, i) => (
                            <Bar key={e.name} dataKey={e.name} fill={COLORS[Math.min(i, 1)]} radius={[4, 4, 0, 0]} />
                        ))}
                    </BarChart>
                </ResponsiveContainer>
            </ChartCard>

            {/* Chart 3: Scatter efficiency vs quality */}
            <ChartCard title="Efficiency vs quality, per prompt" subtitle="Each point is one benchmark prompt. Right = higher savings; below line = quality drop.">
                <ResponsiveContainer width="100%" height="100%">
                    <ScatterChart margin={{ top: 10, right: 20, bottom: 10, left: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                        <XAxis type="number" dataKey="savedPct" name="Tokens saved" unit="%" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={{ stroke: 'rgba(255,255,255,0.12)' }} />
                        <YAxis type="number" dataKey="delta" name="Quality change" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={{ stroke: 'rgba(255,255,255,0.12)' }} />
                        <Tooltip
                            cursor={{ strokeDasharray: '3 3' }}
                            contentStyle={{ background: '#141b2e', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '0.75rem', fontSize: '12px' }}
                        />
                        <Legend wrapperStyle={{ fontSize: 12, paddingTop: 6 }} />
                        <ReferenceLine y={0} stroke="#64748b" />
                        {exps.map((e, i) => (
                            <Scatter key={e.name} name={e.name} data={e.points} fill={COLORS[Math.min(i, 1)]} />
                        ))}
                    </ScatterChart>
                </ResponsiveContainer>
            </ChartCard>

            {/* Human Cross-Check */}
            <div className="glass p-6 sm:p-7 shadow-elevated">
                <div className="flex items-center gap-2.5 mb-2.5">
                    <Users size={18} className="text-violet-400" />
                    <h2 className="text-base sm:text-lg font-bold text-white">Human cross-check calibration</h2>
                </div>
                <p className="mb-4 text-xs sm:text-sm text-slate-300">
                    Double-blind human evaluations across 12 randomly sampled prompts per version.
                </p>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {exps.filter((e) => e.human).map((e) => (
                        <div key={e.name} className="rounded-xl border border-white/12 bg-surface-card/90 p-5 text-xs sm:text-sm text-slate-200 space-y-2">
                            <p className="font-bold text-white flex items-center justify-between">
                                <span>{e.name}</span>
                                <span className="rounded-full bg-violet-500/20 border border-violet-500/30 px-2.5 py-0.5 text-xs text-violet-200 font-mono font-semibold">
                                    {e.human.retentionPct}% retention
                                </span>
                            </p>
                            <p>
                                Score: <strong className="text-white">{e.human.meanOriginal}</strong> original vs{' '}
                                <strong className="text-white">{e.human.meanOptimized}</strong> optimized
                            </p>
                            <p className="text-xs text-slate-400">
                                Win/Tie/Loss breakdown: <span className="text-emerald-300 font-semibold">{e.human.better} better</span>,{' '}
                                <span className="text-slate-300">{e.human.equal} equal</span>,{' '}
                                <span className="text-rose-300 font-semibold">{e.human.worse} worse</span> out of {e.human.n} prompts.
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}
