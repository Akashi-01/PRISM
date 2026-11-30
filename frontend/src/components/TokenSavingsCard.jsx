import { TrendingDown, TrendingUp, Coins, ArrowDown, ArrowUp, Zap } from 'lucide-react'

export default function TokenSavingsCard({ before, after, saved, percent }) {
  const positive = saved > 0;
  const pct = Number(percent);
  const barWidth = before > 0 ? Math.min(100, (after / before) * 100) : 100;

  return (
    <section className="relative overflow-hidden rounded-2xl p-7 sm:p-9 animate-fade-in shadow-elevated border border-white/15">
      {/* Background gradient with vibrant prism refractions */}
      <div className={`absolute inset-0 ${
        positive
          ? 'bg-gradient-to-br from-violet-700/90 via-indigo-600/90 to-blue-700/90'
          : 'bg-gradient-to-br from-slate-800/95 via-slate-800/90 to-indigo-950/95'
      }`} />
      
      {/* Luminous refraction highlights */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-400/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-pink-500/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent pointer-events-none" />

      <div className="relative z-10">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2.5">
              <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-white/20 backdrop-blur-sm">
                {positive ? (
                  <TrendingDown className="h-4 w-4 text-emerald-300" />
                ) : (
                  <TrendingUp className="h-4 w-4 text-amber-300" />
                )}
              </div>
              <p className="text-xs uppercase tracking-widest text-white/80 font-bold">
                {positive ? 'Tokens saved' : 'Structure added'}
              </p>
            </div>
            <p className="text-6xl sm:text-7xl md:text-8xl font-black leading-none text-white tracking-tight drop-shadow-md">
              {pct.toFixed(1)}%
            </p>
          </div>

          <div className="flex gap-7 sm:gap-10">
            <Stat label="Before" value={before} icon={Coins} />
            <Stat label="After" value={after} icon={positive ? ArrowDown : ArrowUp} />
            <Stat label={positive ? "Saved" : "Added"} value={Math.abs(saved)} highlight />
          </div>
        </div>

        {/* Progress bar container */}
        <div className="mt-8">
          <div className="h-2.5 w-full rounded-full bg-black/30 p-0.5 border border-white/20">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-300 via-cyan-300 to-white transition-all duration-1000 ease-out shadow-[0_0_12px_rgba(34,211,238,0.5)]"
              style={{ width: `${barWidth}%` }}
            />
          </div>
          <div className="mt-2.5 flex justify-between text-xs text-white/85 font-semibold">
            <span>{after} tokens after</span>
            <span>{before} tokens before</span>
          </div>
        </div>

        {!positive && (
          <p className="mt-5 text-sm text-white/90 bg-white/10 rounded-xl p-3 border border-white/10 backdrop-blur-sm">
            This prompt was short, so the optimizer added context, clarity, and structural constraints rather than trimming tokens.
          </p>
        )}
      </div>
    </section>
  );
}

function Stat({ label, value, icon: Icon, highlight }) {
  return (
    <div className="text-right">
      <div className={`text-2xl sm:text-3xl font-extrabold font-mono tracking-tight ${highlight ? 'text-white' : 'text-white/95'}`}>
        {value}
      </div>
      <div className="flex items-center justify-end gap-1.5 mt-0.5">
        {Icon && <Icon size={12} className="text-white/60" />}
        <span className="text-xs uppercase tracking-wider text-white/70 font-semibold">{label}</span>
      </div>
    </div>
  );
}
