const Bone = ({ className = '' }) => (
  <div className={`bg-gray-800 animate-pulse rounded ${className}`} />
);

const GameDetailsSkeleton = () => {
  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-surface-canvas">
      {/* ── HERO ───────────────────────────────────────────────────────── */}
      <div className="relative overflow-hidden">
        {/* Banner placeholder */}
        <div className="absolute inset-0 animate-pulse bg-surface-card" />

        <div className="relative mx-auto w-full max-w-7xl px-4 pb-12 pt-32 sm:px-6 lg:px-8">
          {/* Back button */}
          <Bone className="mb-8 h-4 w-16" />

          <div className="flex flex-col items-start gap-8 md:flex-row">
            {/* Cover column */}
            <div className="shrink-0 space-y-3">
              <Bone className="h-64 w-44 rounded-xl" />
              <Bone className="h-10 w-44 rounded-xl" />
            </div>

            {/* Title & meta column */}
            <div className="min-w-0 flex-1 space-y-4 pt-2">
              {/* Title */}
              <Bone className="h-10 w-3/4 rounded-lg" />

              {/* Genre pills */}
              <div className="flex gap-2">
                <Bone className="h-6 w-20 rounded-full" />
                <Bone className="h-6 w-24 rounded-full" />
                <Bone className="h-6 w-16 rounded-full" />
              </div>

              {/* Meta: dev · date */}
              <div className="flex gap-3">
                <Bone className="h-4 w-32" />
                <Bone className="h-4 w-24" />
              </div>

              {/* Platform chips */}
              <div className="flex flex-wrap gap-1.5">
                {[80, 64, 72, 56].map((w, i) => (
                  <Bone key={i} className="h-5 rounded" style={{ width: w }} />
                ))}
              </div>

              {/* Summary lines */}
              <div className="space-y-2 pt-2">
                <Bone className="h-4 w-full" />
                <Bone className="h-4 w-full" />
                <Bone className="h-4 w-5/6" />
              </div>

              {/* Status + rating buttons row */}
              <div className="flex gap-2 pt-2">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Bone key={i} className="h-10 w-24 rounded-xl" />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── MAIN CONTENT ─────────────────────────────────────────────────── */}
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* ── LEFT: Tabs + content ───────────────────────────────────── */}
          <div className="space-y-8 lg:col-span-2">
            {/* Tab bar */}
            <div className="flex gap-6 border-b border-line pb-0">
              {[72, 60, 64, 56].map((w, i) => (
                <Bone key={i} className="h-9 rounded-t" style={{ width: w }} />
              ))}
            </div>

            {/* Stats grid */}
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <Bone key={i} className="h-24 rounded-xl" />
              ))}
            </div>

            {/* Rating distribution block */}
            <Bone className="h-40 w-full rounded-xl" />
          </div>

          {/* ── RIGHT: Sidebar ─────────────────────────────────────────── */}
          <div className="space-y-6">
            {/* User action card */}
            <Bone className="h-48 w-full rounded-2xl" />

            {/* Quick facts card */}
            <div className="space-y-3 rounded-2xl bg-surface-card p-5">
              <Bone className="h-5 w-1/3 rounded" />
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="flex items-center justify-between">
                  <Bone className="h-4 w-24" />
                  <Bone className="h-4 w-20" />
                </div>
              ))}
            </div>

            {/* Similar games */}
            <div className="space-y-3">
              <Bone className="h-5 w-1/3 rounded" />
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-3">
                  <Bone className="h-16 w-12 shrink-0 rounded-lg" />
                  <div className="flex-1 space-y-2">
                    <Bone className="h-4 w-3/4" />
                    <Bone className="h-3 w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GameDetailsSkeleton;

