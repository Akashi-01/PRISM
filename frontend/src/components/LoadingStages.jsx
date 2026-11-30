import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";

const stages = [
  "Analyzing intent…",
  "Extracting requirements…",
  "Finding missing information…",
  "Flagging redundancy…",
  "Rewriting the prompt…",
  "Counting tokens…",
];

export default function LoadingStages() {
  const [i, setI] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setI((n) => Math.min(n + 1, stages.length - 1)), 6000);
    return () => clearInterval(t);
  }, []);

  const progress = ((i + 1) / stages.length) * 100;

  return (
    <div className="glass p-7 sm:p-9 text-center animate-fade-in shadow-elevated border border-white/15">
      <div className="relative mx-auto mb-5 h-14 w-14">
        <div className="absolute inset-0 rounded-full border-2 border-white/10" />
        <div className="absolute inset-0 rounded-full border-2 border-t-violet-400 animate-spin" />
        <Loader2 className="absolute inset-0 m-auto h-6 w-6 text-cyan-300 animate-spin" style={{ animationDuration: '3s' }} />
      </div>

      <p className="text-base sm:text-lg font-bold text-white tracking-tight">{stages[i]}</p>
      <p className="mt-1.5 text-xs sm:text-sm text-slate-300 font-medium">This usually takes 15 to 40 seconds across pipeline stages.</p>

      <div className="mx-auto mt-6 h-2 w-64 rounded-full bg-surface-base border border-white/10 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-1000 ease-out shadow-[0_0_12px_rgba(139,92,246,0.6)]"
          style={{
            width: `${progress}%`,
            background: 'linear-gradient(90deg, #ec4899, #8b5cf6, #38bdf8, #34d399)',
          }}
        />
      </div>

      {/* Stage dots */}
      <div className="mt-4 flex items-center justify-center gap-2.5">
        {stages.map((_, idx) => (
          <div
            key={idx}
            className={`h-2 w-2 rounded-full transition-all duration-300 ${
              idx <= i 
                ? 'bg-cyan-400 shadow-[0_0_8px_#22d3ee] scale-110' 
                : 'bg-white/15 scale-90'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
