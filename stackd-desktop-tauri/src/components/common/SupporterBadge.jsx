const SupporterBadge = ({ className = '' }) => {
    return (
        <div
            className={`supporter-pill group relative inline-flex h-[0.8em] w-fit cursor-pointer items-center justify-center gap-1.5 overflow-hidden rounded-md border border-selection-border px-2.5 shadow-sm ${className}`}
            title="Stackd Supporter"
        >
            <style>
                {`
          .supporter-pill:hover .shine-overlay {
            animation: shine 0.75s ease-in-out forwards;
          }
          @keyframes shine {
            0% { left: -100%; }
            100% { left: 100%; }
          }
        `}
            </style>

            {/* Base Gradient Background */}
            <div className="bg-cta-gradient absolute inset-0 opacity-85 transition-opacity duration-300 group-hover:opacity-100" />

            {/* Shine Animation overlay (Triggers on hover) */}
            <div
                className="shine-overlay pointer-events-none absolute top-0 z-0 h-full w-1/2"
                style={{
                    background:
                        'linear-gradient(to right, rgba(255, 255, 255, 0) 0%, rgba(255, 255, 255, 0.4) 50%, rgba(255, 255, 255, 0) 100%)',
                    transform: 'skewX(-25deg)',
                    left: '-100%',
                }}
            />

            {/* Content */}
            <span className="relative z-10 text-[0.4em] font-extrabold uppercase leading-none tracking-widest text-selection-ink">
                Supporter
            </span>
        </div>
    );
};

export default SupporterBadge;