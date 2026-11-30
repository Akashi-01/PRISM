import { useState } from "react";
import { Check, X, RotateCcw, Clock, Layers } from "lucide-react";
import Section from "./Section";

const STAGE_META = [
  { key: "intent", label: "Intent" },
  { key: "requirements", label: "Requirements" },
  { key: "missingInfo", label: "Missing info" },
  { key: "redundancy", label: "Redundancy" },
  { key: "taskStructure", label: "Structure" },
  { key: "optimize", label: "Optimize" },
];

const MISSING_INFO_INDEX = 2;
const sec = (ms) => `${(ms / 1000).toFixed(1)}s`;

export default function PipelineStepper({ stages = [], onRerun, busy = false }) {
  const [selected, setSelected] = useState("optimize");

  if (!stages.length) {
    return (
      <Section title="Pipeline Stages">
        <p className="text-sm text-slate-400">
          No stage data was saved for this run (it was created before the staged pipeline).
        </p>
      </Section>
    );
  }

  const byName = Object.fromEntries(stages.map((s) => [s.stage, s]));
  const totalTokens = stages.reduce((n, s) => n + s.inputTokens + s.outputTokens, 0);
  const totalMs = stages.reduce((n, s) => n + s.latencyMs, 0);
  const row = byName[selected];
  const selectedIndex = STAGE_META.findIndex((m) => m.key === selected);
  const selectedLabel = STAGE_META[selectedIndex]?.label;

  return (
    <Section title="Pipeline Stages">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {STAGE_META.map((m, i) => {
          const r = byName[m.key];
          const active = m.key === selected;
          return (
            <button
              key={m.key}
              type="button"
              onClick={() => setSelected(m.key)}
              className={`rounded-xl border p-3.5 text-left transition-all duration-200 cursor-pointer ${
                active
                  ? "border-violet-400/60 bg-gradient-to-br from-violet-500/25 to-indigo-500/20 shadow-glow"
                  : "border-white/12 bg-surface-card/90 hover:bg-surface-hover hover:border-white/20"
              }`}
            >
              <div className="flex items-center gap-2">
                <StatusDot status={r?.status} />
                <span className={`text-xs sm:text-sm font-bold truncate ${active ? 'text-white' : 'text-slate-200'}`}>
                  {i + 1}. {m.label}
                </span>
              </div>
              {r ? (
                <p className="mt-1.5 text-[11px] text-slate-300 font-mono">
                  {r.inputTokens + r.outputTokens} tok · {sec(r.latencyMs)}
                  {r.runNumber > 1 && (
                    <span className="ml-1 rounded bg-violet-500/20 px-1 text-[10px] text-violet-300 font-sans">
                      r{r.runNumber}
                    </span>
                  )}
                </p>
              ) : (
                <p className="mt-1.5 text-[11px] text-slate-500">Not run</p>
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-3.5 flex items-center justify-between text-xs text-slate-300 font-medium px-0.5">
        <span className="flex items-center gap-1.5">
          <Layers size={14} className="text-violet-400" />
          Total: <strong className="text-white">{totalTokens}</strong> tokens across {stages.length} stages
        </span>
        <span className="flex items-center gap-1.5 text-slate-300 font-mono">
          <Clock size={13} className="text-cyan-400" />
          {sec(totalMs)}
        </span>
      </div>

      {/* Inspector container */}
      <div className="mt-4 rounded-xl border border-white/12 bg-surface-card/95 p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
          <h3 className="font-bold text-white text-sm sm:text-base flex items-center gap-2.5">
            <span>{selectedLabel} Stage</span>
            {row && (
              <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                row.status === 'success'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
              }`}>
                {row.status}
              </span>
            )}
          </h3>
          {row && (
            <p className="text-xs text-slate-300 font-mono">
              in: <strong className="text-white">{row.inputTokens}</strong> · out: <strong className="text-white">{row.outputTokens}</strong> · {sec(row.latencyMs)}
              {row.model ? ` · ${row.model}` : ""}
            </p>
          )}
        </div>

        <div className="mt-4">
          {!row ? (
            <p className="text-sm text-slate-400">This stage has not run yet.</p>
          ) : row.status === "failed" ? (
            <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-300">
              Failed: {row.error || "unknown error"}
            </div>
          ) : (
            <StageOutput stage={selected} output={row.output} />
          )}
        </div>

        {onRerun && (
          <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-white/10 pt-4">
            <button
              type="button"
              disabled={busy}
              onClick={() => onRerun(selected)}
              className="inline-flex items-center gap-2 rounded-xl border border-violet-400/40 bg-violet-500/20 px-4 py-2 text-xs font-semibold text-violet-200 hover:text-white hover:bg-violet-500/30 hover:border-violet-400/60 transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RotateCcw size={13} className={busy ? "animate-spin" : ""} />
              {busy ? "Compiling…" : "Re-run from this stage"}
            </button>
            {selectedIndex <= MISSING_INFO_INDEX && (
              <span className="text-xs text-slate-400">
                This regenerates clarifying questions and re-compiles the pipeline.
              </span>
            )}
          </div>
        )}
      </div>
    </Section>
  );
}

function StatusDot({ status }) {
  if (status === "success") {
    return (
      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
        <Check size={11} strokeWidth={3} />
      </span>
    );
  }
  if (status === "failed") {
    return (
      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40">
        <X size={11} strokeWidth={3} />
      </span>
    );
  }
  return <span className="h-5 w-5 shrink-0 rounded-full border border-white/20" />;
}

function List({ items }) {
  if (!items?.length) return <p className="text-xs text-slate-400">None</p>;
  return (
    <ul className="list-disc space-y-1.5 pl-4 text-xs sm:text-sm text-slate-200">
      {items.map((t, i) => (
        <li key={i}>{String(t)}</li>
      ))}
    </ul>
  );
}

function Label({ children }) {
  return (
    <p className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">{children}</p>
  );
}

function StageOutput({ stage, output }) {
  if (!output) return null;

  switch (stage) {
    case "intent":
      return (
        <div className="space-y-2.5 text-sm text-slate-200">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-violet-400/40 bg-violet-500/20 px-3 py-0.5 text-xs font-semibold text-violet-200">
              {output.category}
            </span>
            {typeof output.confidence === "number" && (
              <span className="text-xs text-slate-400 font-mono">
                confidence {Math.round(output.confidence * 100)}%
              </span>
            )}
          </div>
          <p className="text-white text-sm font-medium leading-relaxed">{output.primaryGoal}</p>
        </div>
      );

    case "requirements":
      return (
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="rounded-xl bg-surface-raised/70 p-3.5 border border-white/8">
            <Label>Explicit Requirements</Label>
            <List items={output.explicit} />
          </div>
          <div className="rounded-xl bg-surface-raised/70 p-3.5 border border-white/8">
            <Label>Implicit Requirements</Label>
            <List items={output.implicit} />
          </div>
        </div>
      );

    case "missingInfo":
      return output.items?.length ? (
        <ul className="space-y-2">
          {output.items.map((m, i) => (
            <li key={m.id ?? i} className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs sm:text-sm">
              <span className="font-bold text-amber-200">{m.question}</span>
              <span className="ml-2 text-xs text-amber-400/80 font-medium">({m.importance})</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-slate-400">Nothing missing</p>
      );

    case "redundancy":
      return output.items?.length ? (
        <ul className="space-y-2">
          {output.items.map((r, i) => (
            <li key={i} className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs sm:text-sm">
              <p className="font-semibold text-rose-300 line-through">"{r.text}"</p>
              <p className="text-slate-300 mt-1">{r.reason}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-slate-400">None found</p>
      );

    case "taskStructure":
      return (
        <div className="grid sm:grid-cols-2 gap-3.5 text-xs sm:text-sm">
          <div className="rounded-xl bg-surface-raised/70 p-3.5 border border-white/8">
            <Label>Role</Label>
            <p className="text-white font-medium">{output.role}</p>
          </div>
          <div className="rounded-xl bg-surface-raised/70 p-3.5 border border-white/8">
            <Label>Context</Label>
            <p className="text-white font-medium">{output.context}</p>
          </div>
          <div className="rounded-xl bg-surface-raised/70 p-3.5 border border-white/8">
            <Label>Constraints</Label>
            <List items={output.constraints} />
          </div>
          <div className="rounded-xl bg-surface-raised/70 p-3.5 border border-white/8">
            <Label>Output format</Label>
            <p className="text-white font-medium">{output.outputFormat}</p>
          </div>
        </div>
      );

    case "optimize":
      return (
        <div className="space-y-3.5 text-sm">
          <div>
            <Label>Optimized Prompt Output</Label>
            <pre className="max-h-60 overflow-auto rounded-xl bg-surface-raised/90 p-4 font-mono text-xs sm:text-sm text-white border border-white/10 whitespace-pre-wrap break-words leading-relaxed">
              {output.optimizedPrompt}
            </pre>
          </div>
          {output.changes?.length > 0 && (
            <div>
              <Label>Compiler Optimization Log</Label>
              <List items={output.changes} />
            </div>
          )}
        </div>
      );

    default:
      return (
        <pre className="overflow-auto rounded-xl bg-surface-raised/90 p-3 text-xs font-mono text-slate-200">
          {JSON.stringify(output, null, 2)}
        </pre>
      );
  }
}
