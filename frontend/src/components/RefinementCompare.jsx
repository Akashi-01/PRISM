import { useState } from "react";
import Section from "./Section";
import { Copy, Check, GitCompare } from "lucide-react";

export default function RefinementCompare({ previous, current }) {
  if (!previous) return null;

  const delta =
    previous.tokensAfter != null && current.tokensAfter != null
      ? current.tokensAfter - previous.tokensAfter
      : null;

  return (
    <Section title="What changed in this update">
      <div className="flex items-center gap-2.5 mb-3.5 text-xs sm:text-sm text-slate-200">
        <GitCompare size={16} className="text-violet-400 shrink-0" />
        {delta !== null ? (
          <span>
            Optimized prompt went from{" "}
            <strong className="text-white font-mono">{previous.tokensAfter}</strong> to{" "}
            <strong className="text-white font-mono">{current.tokensAfter}</strong> tokens (
            <span className={delta <= 0 ? "text-emerald-300 font-bold font-mono" : "text-amber-300 font-bold font-mono"}>
              {delta > 0 ? "+" : ""}{delta}
            </span>
            ). Savings vs. original:{" "}
            <span className="text-slate-400 font-mono">{Number(previous.percentSaved).toFixed(1)}%</span> →{" "}
            <span className="text-emerald-300 font-bold font-mono">{Number(current.percentSaved).toFixed(1)}%</span>.
          </span>
        ) : (
          <span>Comparison between compilation revision versions.</span>
        )}
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <Box label="Previous version" text={previous.optimizedPrompt} />
        <Box label="Updated version" text={current.optimizedPrompt} accent copyable />
      </div>
    </Section>
  );
}

function Box({ label, text, accent, copyable }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      alert("Copy failed. Select the text and copy it manually.");
    }
  };

  return (
    <div
      className={`rounded-xl border p-4 sm:p-5 transition-all shadow-sm ${
        accent
          ? "border-violet-500/35 bg-gradient-to-b from-violet-950/30 to-surface-card/90 shadow-[0_4px_25px_rgba(139,92,246,0.1)]"
          : "border-white/12 bg-surface-card/90"
      }`}
    >
      <div className="mb-3 flex items-center justify-between pb-2 border-b border-white/8">
        <p className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-300">{label}</p>
        {copyable && (
          <button
            type="button"
            onClick={copy}
            className="flex items-center gap-1.5 rounded-lg border border-violet-400/40 bg-violet-500/20 px-3 py-1 text-xs font-bold text-violet-200 hover:text-white hover:bg-violet-500/30 hover:border-violet-400/60 transition-all duration-200"
          >
            {copied ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
            <span>{copied ? "Copied!" : "Copy"}</span>
          </button>
        )}
      </div>
      <pre className="max-h-72 overflow-auto whitespace-pre-wrap break-words font-mono text-xs sm:text-sm text-slate-200 leading-relaxed">
        {text}
      </pre>
    </div>
  );
}
