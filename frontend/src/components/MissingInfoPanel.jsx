import { useEffect, useState } from "react";
import Section from "./Section";
import { useElapsed } from "../hooks/useElapsed";
import { HelpCircle, Check, Send } from "lucide-react";

const IMPORTANCE_STYLE = {
  high: "bg-rose-500/20 text-rose-300 border-rose-500/30",
  medium: "bg-amber-500/20 text-amber-300 border-amber-500/30",
  low: "bg-white/10 text-slate-300 border-white/10",
};

export default function MissingInfoPanel({
  items = [],
  saved = [],
  onSubmit,
  busy = false,
  disabled = false,
}) {
  const questions = items.map((it, i) => ({ ...it, id: it.id ?? `q${i + 1}` }));

  const itemsKey = questions.map((q) => q.id + q.question).join("|");
  const savedKey = JSON.stringify(saved);

  const [answers, setAnswers] = useState({});
  const elapsed = useElapsed(busy);

  useEffect(() => {
    setAnswers(Object.fromEntries(saved.map((c) => [c.questionId, c.answer])));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itemsKey, savedKey]);

  const setAnswer = (id, value) => setAnswers((prev) => ({ ...prev, [id]: value }));

  const filled = Object.entries(answers)
    .filter(([, v]) => v && v.trim())
    .map(([questionId, answer]) => ({ questionId, answer: answer.trim() }));

  const handleSubmit = () => {
    if (busy || disabled || !filled.length) return;
    onSubmit(filled);
  };

  return (
    <Section title="Missing information">
      {questions.length === 0 ? (
        <div className="flex items-center gap-2 text-sm text-slate-300">
          <Check size={16} className="text-emerald-400" />
          <span>Nothing important is missing from this prompt.</span>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-slate-300">
              Answer any of these questions and PRISM will compile an enriched prompt incorporating your answers.
            </p>
            {saved.length > 0 && (
              <span className="rounded-full border border-emerald-500/40 bg-emerald-500/15 px-3 py-0.5 text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                <Check size={12} />
                {saved.length} answer{saved.length > 1 ? "s" : ""} applied
              </span>
            )}
          </div>

          <div className="space-y-3.5">
            {questions.map((q) => (
              <div
                key={q.id}
                className="rounded-xl border border-white/12 bg-surface-card/90 p-4 sm:p-5 transition-all hover:border-violet-400/40 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                  <div className="flex items-center gap-2.5">
                    <HelpCircle size={16} className="text-violet-400 shrink-0" />
                    <p className="text-sm font-bold text-white">{q.question}</p>
                  </div>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${
                      IMPORTANCE_STYLE[q.importance] ?? IMPORTANCE_STYLE.low
                    }`}
                  >
                    {q.importance}
                  </span>
                </div>

                {q.suggestedAnswers?.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {q.suggestedAnswers.map((s) => {
                      const on = (answers[q.id] ?? "") === s;
                      return (
                        <button
                          key={s}
                          type="button"
                          disabled={busy || disabled}
                          onClick={() => setAnswer(q.id, on ? "" : s)}
                          className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all duration-200 disabled:opacity-50 ${
                            on
                              ? "border-violet-400/60 bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-sm"
                              : "border-white/12 bg-surface-raised text-slate-300 hover:border-violet-400/40 hover:text-white hover:bg-violet-500/10"
                          }`}
                        >
                          {s}
                        </button>
                      );
                    })}
                  </div>
                )}

                <input
                  type="text"
                  value={answers[q.id] ?? ""}
                  onChange={(e) => setAnswer(q.id, e.target.value)}
                  disabled={busy || disabled}
                  maxLength={1000}
                  placeholder="Type your own answer (optional)…"
                  className="input-dark mt-3 w-full px-4 py-2.5 text-xs sm:text-sm"
                />
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3.5 pt-2">
            <button
              type="button"
              onClick={handleSubmit}
              disabled={busy || disabled || !filled.length}
              className="btn-primary px-5 py-2.5 text-sm flex items-center gap-2"
            >
              <Send size={14} />
              <span>{busy ? `Re-compiling… ${elapsed}s` : "Update optimized prompt"}</span>
            </button>
            {disabled && (
              <span className="text-xs text-slate-400">
                This run has no saved stages, so it cannot be refined.
              </span>
            )}
            {!disabled && !filled.length && (
              <span className="text-xs text-slate-400">Answer at least one question to continue.</span>
            )}
          </div>
        </div>
      )}
    </Section>
  );
}
