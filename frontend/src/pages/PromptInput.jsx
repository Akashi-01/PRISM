import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { analyzePrompt, getErrorMessage } from '../api/prompts';
import Spinner from '../components/Spinner';
import ErrorBanner from '../components/ErrorBanner';
import LoadingStages from "../components/LoadingStages";
import { useElapsed } from '../hooks/useElapsed';
import { Sparkles, Send, Wand2, Zap } from 'lucide-react';

const SAMPLES = [
  {
    label: "Verbose email",
    text: "Hi, I hope you are doing well today. I would like you to please help me write an email. The email is for my manager. Basically what I need is an email to my manager about taking leave. I want to take some leave from work, so please write the email for me. It should be a polite email and it should be professional, and also make sure the tone is polite and respectful because he is my manager. Please make it not too long but also not too short.",
  },
  {
    label: "Study plan",
    text: "I need you to please help me with creating a study plan. Basically I have exams coming up in about three weeks and I want you to make a really good study plan for me that covers all my subjects, and I would like it to be detailed but also not too complicated, and please make sure that it is realistic and that I can actually follow it every day without getting tired.",
  },
  {
    label: "Vague signup page",
    text: "I want to design a signup page",
  },
];

const PROVIDERS = [
  { id: 'groq', label: 'Groq', hint: 'fast' },
  { id: 'gemini', label: 'Gemini', hint: 'Google' },
]

export default function PromptInput() {
    const navigate = useNavigate()
    const [prompt, setPrompt] = useState('')
    const [provider, setProvider] = useState('groq')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const elapsed = useElapsed(loading)

    const handleSubmit = async () => {
        if (loading || !prompt.trim()) return
        setLoading(true)
        setError('')
        try {
            const result = await analyzePrompt(prompt.trim(), provider)
            navigate(`/results/${result.id}`)
        } catch (err) {
            setError(getErrorMessage(err))
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="max-w-3xl mx-auto space-y-7 animate-fade-in">
            {/* Luminous Hero Card with Prism Refraction */}
            <div className="glass-hero p-7 sm:p-9 relative">
                {/* Soft ambient refraction orbs */}
                <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-bl from-violet-500/15 via-indigo-500/10 to-transparent rounded-full blur-3xl pointer-events-none" />
                <div className="absolute bottom-0 left-0 w-64 h-64 bg-gradient-to-tr from-cyan-500/12 via-blue-500/8 to-transparent rounded-full blur-3xl pointer-events-none" />

                <div className="relative z-10">
                    <div className="flex items-center gap-3.5 mb-3.5">
                        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500/25 to-cyan-500/20 border border-white/20 shadow-[0_0_20px_rgba(139,92,246,0.25)]">
                            <Wand2 className="h-5 w-5 text-violet-300" />
                        </div>
                        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                            Optimize a prompt
                        </h1>
                    </div>
                    <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-xl">
                        Paste a raw prompt. PRISM analyzes intent, strips redundancy, enriches missing context, and reveals your token savings.
                    </p>
                </div>
            </div>

            {/* Example Prompts row */}
            <div className="flex flex-wrap items-center gap-2.5">
                <span className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-slate-400">
                    Try an example:
                </span>
                {SAMPLES.map((s) => (
                    <button
                        key={s.label}
                        type="button"
                        disabled={loading}
                        onClick={() => setPrompt(s.text)}
                        className="rounded-full border border-white/12 bg-surface-card/90 px-4 py-1.5 text-xs sm:text-sm font-medium text-slate-200 hover:text-white hover:border-violet-400/50 hover:bg-violet-500/15 hover:shadow-sm hover:shadow-violet-500/20 transition-all duration-200 disabled:opacity-50 active:scale-95"
                    >
                        {s.label}
                    </button>
                ))}
            </div>

            {/* Model Selector row */}
            <div className="flex flex-wrap items-center gap-2.5">
                <span className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-slate-400">
                    Model:
                </span>
                {PROVIDERS.map((p) => {
                    const active = provider === p.id;
                    return (
                        <button
                            key={p.id}
                            type="button"
                            disabled={loading}
                            onClick={() => setProvider(p.id)}
                            className={`rounded-full px-4 py-1.5 text-xs sm:text-sm font-medium transition-all duration-200 disabled:opacity-50 ${
                                active
                                    ? 'border border-violet-400/50 bg-gradient-to-r from-violet-600 via-indigo-600 to-violet-500 text-white shadow-md shadow-violet-500/30 font-semibold'
                                    : 'border border-white/12 bg-surface-card/90 text-slate-300 hover:text-white hover:border-white/25 hover:bg-surface-hover'
                            }`}
                        >
                            {p.label} <span className={active ? "text-violet-200" : "text-slate-400"}>({p.hint})</span>
                        </button>
                    );
                })}
            </div>

            {/* Prompt Editor Card */}
            <div className="glass p-3 sm:p-4 rounded-2xl shadow-elevated">
                <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    disabled={loading}
                    rows={8}
                    placeholder="Paste your raw prompt here to compile and optimize…"
                    className="input-dark w-full resize-none p-4 text-sm sm:text-base rounded-xl font-normal leading-relaxed"
                />

                <div className="flex items-center justify-between mt-3 px-1 pt-1">
                    <span className="text-xs font-mono font-medium text-slate-400">
                        <strong className="text-slate-200">{prompt.length}</strong> characters
                    </span>
                    <button
                        onClick={handleSubmit}
                        disabled={loading || prompt.trim().length < 10}
                        className="btn-primary px-6 py-2.5 text-sm flex items-center gap-2"
                    >
                        <span>{loading ? `Compiling… ${elapsed}s` : 'Analyze & Optimize'}</span>
                        {!loading && <Send size={15} />}
                    </button>
                </div>
            </div>

            {loading && <LoadingStages />}
            <ErrorBanner message={error} />
        </div>
    )
}
