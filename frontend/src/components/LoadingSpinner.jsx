import { Disc3 } from 'lucide-react'

export const LoadingSpinner = ({ label = 'Loading', icon: Icon = Disc3 }) => (
  <div className="flex min-h-40 flex-col items-center justify-center gap-4 text-muted">
    <Icon className="h-12 w-12 animate-spin text-neutral-400" strokeWidth={1.75} />
    <p className="text-sm font-semibold tracking-wide text-neutral-400">{label}</p>
  </div>
)
