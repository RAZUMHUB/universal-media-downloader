export function SkeletonResult() {
  return (
    <div className="glass-card p-6 animate-pulse">
      <div className="grid grid-cols-1 md:grid-cols-[160px_1fr] gap-6">
        <div className="skeleton rounded-xl aspect-video md:h-24" />
        <div className="flex flex-col gap-3">
          <div className="skeleton h-3 w-20 rounded-full" />
          <div className="skeleton h-5 w-[88%] rounded-lg" />
          <div className="skeleton h-4 w-[60%] rounded-lg" />
          <div className="flex gap-2 mt-2">
            <div className="skeleton h-9 w-9 rounded-lg" />
            <div className="skeleton h-9 w-9 rounded-lg" />
            <div className="skeleton h-9 flex-1 rounded-lg" />
          </div>
        </div>
      </div>
      <div className="mt-5 pt-5 border-t border-[--border]">
        <div className="skeleton h-3 w-32 rounded mb-3" />
        <div className="grid grid-cols-2 gap-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="skeleton h-12 rounded-xl" />
          ))}
        </div>
      </div>
    </div>
  );
}
