import { useState } from "react";
import Section from "./Section";
import { Copy, Check, Sparkles } from "lucide-react";

function getFlagTexts(analysis) {
  let a = analysis;
  if (typeof a === "string") {
    try { a = JSON.parse(a); } catch { return []; }
  }
  const list = a?.redundancyFlags ?? a?.redundancy_flags ?? a?.redundancies ?? [];
  if (!Array.isArray(list)) return [];
  return list
    .map((r) => (typeof r === "string" ? r : r?.text))
    .filter(Boolean)
    .map((t) => String(t).trim().replace(/^["']|["']$/g, ""));
}

// Split text into [{ t, hit }] segments. Flags that don't match exactly are skipped.
function buildSegments(text, flags) {
  const lower = text.toLowerCase();
  const ranges = [];
  flags.forEach((f) => {
    const i = lower.indexOf(f.toLowerCase());
    if (i !== -1) ranges.push([i, i + f.length]);
  });
  ranges.sort((a, b) => a[0] - b[0]);

  const merged = [];
  ranges.forEach(([s, e]) => {
    const last = merged[merged.length - 1];
    if (last && s <= last[1]) last[1] = Math.max(last[1], e);
    else merged.push([s, e]);
  });

  const out = [];
  let pos = 0;
  merged.forEach(([s, e]) => {
    if (s > pos) out.push({ t: text.slice(pos, s), hit: false });
    out.push({ t: text.slice(s, e), hit: true });
    pos = e;
  });
  if (pos < text.length) out.push({ t: text.slice(pos), hit: false });
  return { segments: out, count: merged.length };
}

export default function PromptComparison({ raw, optimized, tokensBefore, tokensAfter, analysis }) {
  const [copied, setCopied] = useState(false);
  const { segments, count } = buildSegments(raw, getFlagTexts(analysis));

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(optimized);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      alert("Copy failed. Select the text and copy it manually.");
    }
  };

  return (
    <Section title="Original vs optimized">
      {count > 0 && (
        <p className="mb-4 text-xs sm:text-sm text-slate-300 flex items-center gap-1.5">
          <mark className="rounded bg-rose-500/20 border border-rose-500/30 px-2 py-0.5 text-rose-300 line-through text-xs font-semibold">
            Highlighted
          </mark>{" "}
          <span>text was detected as redundant and removed from the compiled prompt.</span>
        </p>
      )}
      <div className="grid gap-5 md:grid-cols-2">
        <Panel label="Original Prompt" tokens={tokensBefore}>
          {segments.map((s, i) =>
            s.hit ? (
              <mark key={i} className="rounded bg-rose-500/20 px-1 py-0.5 text-rose-300 line-through">
                {s.t}
              </mark>
            ) : (
              <span key={i}>{s.t}</span>
            )
          )}
        </Panel>
        <Panel
          label="Optimized Prompt"
          tokens={tokensAfter}
          accent
          action={
            <button
              onClick={copy}
              className="flex items-center gap-1.5 rounded-lg border border-violet-400/40 bg-violet-500/20 px-3 py-1.5 text-xs font-semibold text-violet-200 hover:text-white hover:bg-violet-500/30 hover:border-violet-400/60 transition-all duration-200"
            >
              {copied ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
              <span>{copied ? "Copied!" : "Copy"}</span>
            </button>
          }
        >
          {optimized}
        </Panel>
      </div>
    </Section>
  );
}

function Panel({ label, tokens, action, accent, children }) {
  return (
    <div
      className={`flex flex-col rounded-xl border p-4 sm:p-5 transition-all ${
        accent
          ? "border-violet-500/30 bg-gradient-to-b from-violet-950/30 to-surface-card/90 shadow-[0_4px_25px_rgba(139,92,246,0.1)]"
          : "border-white/10 bg-surface-card/90"
      }`}
    >
      <div className="mb-3 flex items-center justify-between pb-2 border-b border-white/8">
        <span className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-slate-300">
          {label}{" "}
          <span className="text-slate-400 font-normal">· {tokens} tokens</span>
        </span>
        {action}
      </div>
      <pre className="max-h-96 overflow-auto whitespace-pre-wrap break-words font-mono text-xs sm:text-sm text-slate-100 leading-relaxed">
        {children}
      </pre>
    </div>
  );
}
