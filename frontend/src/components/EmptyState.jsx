import { Music } from 'lucide-react'

export const EmptyState = ({ title, description, action }) => (
  <div className="flex min-h-64 flex-col items-center justify-center rounded-lg bg-[#181818] px-6 py-12 text-center border border-white/5 shadow-md">
    <div className="mb-6 grid h-16 w-16 place-items-center rounded-full bg-[#282828] text-muted">
      <Music size={32} />
    </div>
    <h2 className="text-xl font-bold text-white mb-2">{title}</h2>
    <p className="max-w-md text-sm leading-6 text-muted">{description}</p>
    {action ? <div className="mt-8">{action}</div> : null}
  </div>
)
