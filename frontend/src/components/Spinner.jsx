export default function Spinner({ label = 'Loading…' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16">
      <div className="relative h-10 w-10">
        <div className="absolute inset-0 rounded-full border-2 border-white/10" />
        <div className="absolute inset-0 rounded-full border-2 border-t-violet-400 border-r-cyan-400 animate-spin" />
        <div className="absolute inset-2 rounded-full bg-violet-500/10 blur-xs" />
      </div>
      <span className="text-xs sm:text-sm font-medium text-slate-300">{label}</span>
    </div>
  )
}
