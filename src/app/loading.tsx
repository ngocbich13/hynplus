export default function Loading() {
  return (
    <div className="min-h-screen flex flex-col">
      <div className="h-24 glass-header animate-pulse" />
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 flex-1 space-y-8">
        <div className="h-40 glass-card animate-pulse" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
          <div className="lg:col-span-3 h-72 glass-card animate-pulse" />
          <div className="lg:col-span-9 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-5">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="aspect-[3/4] glass-card animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
