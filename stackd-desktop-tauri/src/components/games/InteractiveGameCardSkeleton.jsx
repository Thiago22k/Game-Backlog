const InteractiveGameCardSkeleton = () => {
    return (
        <div className="pointer-events-none overflow-hidden rounded-2xl bg-surface-card">
            {/* Header con Status y Rating */}
            <div className="flex h-12 items-center justify-between px-4">
                {/* Status Button Placeholder */}
                <div className="h-8 w-8 animate-pulse rounded-full bg-surface-elevated" />

                {/* Star Rating Placeholder */}
                <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((_, i) => (
                        <div key={i} className="h-4 w-4 animate-pulse rounded-full bg-surface-elevated" />
                    ))}
                </div>

                {/* IGDB Rating Placeholder */}
                <div className="h-8 w-8 animate-pulse rounded-lg bg-surface-elevated" />
            </div>

            {/* Artwork Banner Placeholder */}
            <div className="mx-4 mb-8">
                <div className="h-32 w-full animate-pulse rounded-lg bg-surface-elevated" />
            </div>

            {/* Cover Circular Placeholder */}
            <div className="relative z-10 -mt-12 mb-3 flex justify-center">
                <div className="h-24 w-24 animate-pulse rounded-full border-4 border-surface-card bg-surface-hover" />
            </div>

            {/* Info Placeholder */}
            <div className="px-4 pb-4 text-center">
                {/* Title Placeholder */}
                <div className="mb-1 flex min-h-[3rem] flex-col items-center justify-center gap-2">
                    <div className="h-4 w-3/4 animate-pulse rounded bg-surface-elevated" />
                    <div className="h-4 w-1/2 animate-pulse rounded bg-surface-elevated" />
                </div>

                {/* Genre and Year Placeholder */}
                <div className="mt-2 flex justify-center">
                    <div className="h-3 w-1/3 animate-pulse rounded bg-surface-hover" />
                </div>
            </div>
        </div>
    );
};

export default InteractiveGameCardSkeleton;