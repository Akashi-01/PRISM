import { useEffect, useState } from 'react'
import { evaluatePrompt, getEvaluation, getErrorMessage } from '../api/prompts'
import { ShieldCheck, ChevronDown, Award } from 'lucide-react'

const CRITERIA = [
    ['relevance', 'Relevance'],
    ['completeness', 'Completeness'],
    ['instructionFollowing', 'Instruction following'],
    ['formatCorrectness', 'Format'],
]

function verdict(delta) {
    if (delta > 0.25) return { text: 'The optimized prompt produced a superior response', cls: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300' }
    if (delta >= -0.25) return { text: 'Response quality successfully preserved', cls: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300' }
    if (delta >= -0.75) return { text: 'Slightly lower response quality', cls: 'border-amber-500/40 bg-amber-500/15 text-amber-300' }
    return { text: 'Response quality dropped', cls: 'border-rose-500/40 bg-rose-500/15 text-rose-300' }
}

function ResponseCard({ title, row }) {
    return (
        <div className="rounded-xl border border-white/12 bg-surface-card/90 p-4 sm:p-5 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
                <h3 className="font-bold text-sm sm:text-base text-white">{title}</h3>
                <span className="text-sm font-extrabold text-violet-300 font-mono bg-violet-500/20 border border-violet-500/30 px-2.5 py-0.5 rounded-lg">
                    {row.overallScore.toFixed(2)} / 5
                </span>
            </div>
            <div className="mb-3 flex flex-wrap gap-2">
                {CRITERIA.map(([key, label]) => (
                    <span key={key} className="rounded-lg border border-white/10 bg-surface-raised px-2.5 py-1 text-[11px] text-slate-300">
                        {label}: <strong className="text-white font-mono">{row[key]}</strong>
                    </span>
                ))}
            </div>
            <p className="mb-3 text-xs italic text-slate-300 leading-relaxed bg-white/5 rounded-lg p-2.5 border border-white/5">
                {row.judgeRationale}
            </p>
            <details className="group">
                <summary className="cursor-pointer text-xs font-bold text-violet-300 hover:text-white flex items-center gap-1 transition-colors">
                    <span>Show complete model response</span>
                    <ChevronDown size={12} className="group-open:rotate-180 transition-transform" />
                </summary>
                <pre className="mt-2.5 max-h-80 overflow-auto whitespace-pre-wrap rounded-xl bg-surface-raised p-3.5 text-xs text-slate-200 font-mono border border-white/10 leading-relaxed">
                    {row.responseText}
                </pre>
            </details>
        </div>
    )
}

export default function QualityCheck({ sessionId, currentRun }) {
    const [data, setData] = useState(null)
    const [loading, setLoading] = useState(true)
    const [running, setRunning] = useState(false)
    const [error, setError] = useState('')

    useEffect(() => {
        let cancelled = false
        setLoading(true)
        setData(null)
        setError('')
        getEvaluation(sessionId)
            .then((res) => { if (!cancelled) setData(res) })
            .catch((err) => {
                if (cancelled) return
                if (err.response?.status !== 404) {
                    setError(getErrorMessage(err, 'Could not load the quality check'))
                }
            })
            .finally(() => { if (!cancelled) setLoading(false) })
        return () => { cancelled = true }
    }, [sessionId])

    const run = async () => {
        setRunning(true)
        setError('')
        try {
            setData(await evaluatePrompt(sessionId))
        } catch (err) {
            setError(getErrorMessage(err, 'Quality check failed'))
        } finally {
            setRunning(false)
        }
    }

    const original = data?.responses.find((r) => r.variant === 'original')
    const optimized = data?.responses.find((r) => r.variant === 'optimized')
    const s = data?.summary
    const stale = s && currentRun != null && s.runNumber < currentRun
    const v = s ? verdict(s.qualityDelta) : null

    return (
        <div className="glass p-6 sm:p-7 animate-fade-in shadow-elevated">
            <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/20 border border-emerald-500/30 shrink-0 mt-0.5">
                        <ShieldCheck className="h-5 w-5 text-emerald-400" />
                    </div>
                    <div>
                        <h2 className="text-base sm:text-lg font-bold text-white">Answer quality benchmark</h2>
                        <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
                            Dual-evaluates original and compiled prompts through an AI judge calibrated against user criteria.
                        </p>
                    </div>
                </div>
                {data && (
                    <button
                        onClick={run}
                        disabled={running}
                        className="rounded-xl border border-violet-400/40 bg-violet-500/20 px-4 py-2 text-xs font-bold text-violet-200 hover:text-white hover:bg-violet-500/30 transition-all disabled:opacity-50"
                    >
                        {running ? 'Running…' : 'Run again'}
                    </button>
                )}
            </div>

            {error && <p className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs sm:text-sm text-rose-300">{error}</p>}

            {loading && <p className="text-xs sm:text-sm text-slate-400">Loading quality scores…</p>}

            {!loading && !data && (
                <div className="rounded-xl border border-white/12 bg-surface-card/70 p-6 text-center">
                    <Award className="h-9 w-9 text-violet-300 mx-auto mb-2.5 opacity-85" />
                    <button
                        onClick={run}
                        disabled={running}
                        className="btn-primary px-6 py-2.5 text-sm font-semibold inline-flex items-center gap-2"
                    >
                        {running ? 'Running quality check…' : 'Run quality check'}
                    </button>
                    <p className="mt-2.5 text-xs text-slate-400">
                        Takes about 10 to 20 seconds across 4 model runs.
                    </p>
                </div>
            )}

            {data && original && optimized && (
                <div className="space-y-4">
                    {stale && (
                        <p className="rounded-xl border border-amber-500/40 bg-amber-500/15 p-3 text-xs sm:text-sm text-amber-200 font-medium">
                            This check was run on an earlier version of the optimized prompt. Run it again to check the latest one.
                        </p>
                    )}

                    <div className={`rounded-xl border p-3.5 text-sm font-bold ${v.cls}`}>
                        {v.text}
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <div className="rounded-xl border border-white/12 bg-surface-card/90 p-4">
                            <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Original answer</p>
                            <p className="mt-1 text-2xl font-black text-white font-mono">{s.qualityOriginal.toFixed(2)} / 5</p>
                        </div>
                        <div className="rounded-xl border border-white/12 bg-surface-card/90 p-4">
                            <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Optimized answer</p>
                            <p className="mt-1 text-2xl font-black text-white font-mono">{s.qualityOptimized.toFixed(2)} / 5</p>
                        </div>
                        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/15 p-4">
                            <p className="text-[11px] uppercase tracking-wider text-emerald-300/90 font-semibold">Quality retained</p>
                            <p className="mt-1 text-2xl font-black text-emerald-300 font-mono">{s.qualityRetentionPct}%</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <ResponseCard title="Answer to original prompt" row={original} />
                        <ResponseCard title="Answer to compiled prompt" row={optimized} />
                    </div>
                </div>
            )}
        </div>
    )
}
