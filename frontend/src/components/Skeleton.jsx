export const CardSkeleton = ({ compact }) => (
  <div className={`rounded-lg bg-[#181818] relative overflow-hidden ${compact ? 'p-2 flex items-center gap-4' : 'flex flex-col'}`}>
    <div className={`shrink-0 bg-[#282828] animate-pulse ${compact ? 'w-16 h-16 rounded-md' : 'w-full aspect-square rounded-t-lg'}`}></div>
    <div className={compact ? 'flex-1' : 'p-4 pt-3'}>
      <div className="h-4 bg-[#282828] rounded w-3/4 animate-pulse mb-3"></div>
      <div className="h-3 bg-[#282828] rounded w-1/2 animate-pulse"></div>
      {!compact && <div className="h-2 bg-[#282828] rounded w-1/4 animate-pulse mt-3"></div>}
    </div>
  </div>
)

export const SkeletonGrid = ({ count = 6, compact = false }) => (
  <div className="flex gap-6 overflow-x-hidden">
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="w-48 shrink-0">
        <CardSkeleton compact={compact} />
      </div>
    ))}
  </div>
)
