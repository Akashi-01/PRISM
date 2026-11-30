import Section from './Section'
import { Target, CheckCircle2, AlertOctagon } from 'lucide-react'

function parse(analysis) {
    if (typeof analysis === 'string') {
        try { return JSON.parse(analysis) } catch { return {} }
    }
    return analysis ?? {}
}

function toText(v) {
    if (v == null) return ''
    if (typeof v === 'string' || typeof v === 'number') return String(v)
    if (Array.isArray(v)) return v.map(toText).join(', ')
    if (typeof v === 'object') {
        return Object.entries(v).map(([k, val]) => `${k}: ${toText(val)}`).join(' · ')
    }
    return String(v)
}

const pick = (a, ...keys) => keys.map((k) => a[k]).find((v) => v !== undefined)

function normalizeAnalysis(a) {
    const out = { ...a }

    if (a.intent && !a.intent.summary && a.intent.primaryGoal) {
        out.intent = { ...a.intent, summary: a.intent.primaryGoal }
    }

    if (a.requirements && !Array.isArray(a.requirements)) {
        out.requirements = [
            ...(a.requirements.explicit ?? []).map((text) => ({ type: 'explicit', text })),
            ...(a.requirements.implicit ?? []).map((text) => ({ type: 'implicit', text })),
        ]
    }

    if (a.missingInfo && !Array.isArray(a.missingInfo) && Array.isArray(a.missingInfo.items)) {
        out.missingInfo = a.missingInfo.items.map((m) => ({
            item: m.question,
            why: m.importance ? `Importance: ${m.importance}` : undefined,
        }))
    }

    if (a.redundancy && !Array.isArray(a.redundancy) && Array.isArray(a.redundancy.items)) {
        out.redundancyFlags = a.redundancy.items
    }

    return out
}

export default function AnalysisPanel({ analysis }) {
    const a = normalizeAnalysis(parse(analysis))
    const intent = pick(a, 'intent') ?? {}
    const requirements = Array.isArray(pick(a, 'requirements')) ? pick(a, 'requirements') : []
    const redundancy = Array.isArray(pick(a, 'redundancyFlags', 'redundancy_flags', 'redundancies'))
        ? pick(a, 'redundancyFlags', 'redundancy_flags', 'redundancies')
        : []

    return (
        <Section title="Analysis breakdown">
            <div className="grid gap-5 md:grid-cols-3">
                {/* Intent Card */}
                <div className="rounded-xl border border-white/12 bg-surface-card/90 p-5 flex flex-col justify-between shadow-sm">
                    <div>
                        <div className="flex items-center gap-2 mb-3">
                            <Target size={16} className="text-violet-400" />
                            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                                Intent
                            </h3>
                        </div>
                        {intent.category && (
                            <span className="inline-block rounded-full border border-violet-400/40 bg-violet-500/20 px-3 py-0.5 text-xs font-semibold text-violet-200 mb-2.5">
                                {intent.category}
                            </span>
                        )}
                        <p className="text-sm text-slate-100 leading-relaxed">
                            {toText(intent.summary ?? intent) || 'Not detected'}
                        </p>
                    </div>
                </div>

                {/* Requirements Card */}
                <div className="rounded-xl border border-white/12 bg-surface-card/90 p-5 flex flex-col shadow-sm">
                    <div className="flex items-center gap-2 mb-3">
                        <CheckCircle2 size={16} className="text-emerald-400" />
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                            Requirements
                        </h3>
                    </div>
                    {requirements.length === 0 ? (
                        <p className="text-sm text-slate-400">None extracted</p>
                    ) : (
                        <ul className="space-y-2 overflow-y-auto max-h-56 pr-1">
                            {requirements.map((r, i) => (
                                <li key={i} className="flex items-start gap-2.5 text-sm text-slate-200">
                                    <span className={`mt-0.5 shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                                        r.type === 'explicit'
                                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                            : 'bg-white/10 text-slate-300 border border-white/10'
                                    }`}>
                                        {r.type ?? 'req'}
                                    </span>
                                    <span className="leading-tight text-xs sm:text-sm">{toText(r.text ?? r)}</span>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                {/* Redundancy Flags Card */}
                <div className="rounded-xl border border-white/12 bg-surface-card/90 p-5 flex flex-col shadow-sm">
                    <div className="flex items-center gap-2 mb-3">
                        <AlertOctagon size={16} className="text-rose-400" />
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                            Redundancy flags
                        </h3>
                    </div>
                    {redundancy.length === 0 ? (
                        <p className="text-sm text-slate-400">None found</p>
                    ) : (
                        <ul className="space-y-2.5 overflow-y-auto max-h-56 pr-1">
                            {redundancy.map((r, i) => (
                                <li key={i} className="rounded-lg border border-rose-500/25 bg-rose-500/10 p-3 text-xs">
                                    <p className="font-semibold text-rose-300 line-through">"{toText(r.text ?? r)}"</p>
                                    {r.reason && <p className="mt-1 text-slate-300">{toText(r.reason)}</p>}
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </Section>
    )
}
