import { AlertTriangle } from 'lucide-react'

export default function ErrorBanner({ message }) {
  if (!message) return null
  return (
    <div className="flex items-start gap-3 rounded-xl border border-rose-500/30 bg-rose-500/15 px-4 py-3 text-xs sm:text-sm text-rose-200 animate-fade-in shadow-sm">
      <AlertTriangle size={16} className="mt-0.5 shrink-0 text-rose-300" />
      <span className="font-medium leading-relaxed">{message}</span>
    </div>
  )
}
