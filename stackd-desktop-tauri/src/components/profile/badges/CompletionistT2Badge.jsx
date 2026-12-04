const shineStyle = {
    background:
        'linear-gradient(to right, rgba(255, 255, 255, 0) 0%, rgba(255, 255, 255, 0.55) 50%, rgba(255, 255, 255, 0) 100%)',
    transform: 'skewX(-25deg)',
    left: '-100%',
};

const chevronClip =
    'polygon(0 0, calc(100% - 0.22em) 0, 100% 50%, calc(100% - 0.22em) 100%, 0 100%, 0.14em 50%)';

const CompletionistT2Badge = ({ className = '' }) => {
    return (
        <div
            className={`completionist-t2-pill group relative inline-flex h-[0.8em] w-fit cursor-pointer items-center justify-center p-[0.045em] transition-transform duration-200 hover:-translate-y-[0.04em] ${className}`}
            title="Stackd Completionist · Tier II"
            style={{
                background: 'rgba(241, 245, 249, 0.55)',
                clipPath: chevronClip,
            }}
        >
            <style>
                {`
                    .completionist-t2-pill .shine-overlay {
                        animation: comp-t2-glint 6.2s ease-in-out infinite;
                    }
                    .completionist-t2-pill:hover .shine-overlay {
                        animation: comp-t2-shine 0.7s ease-in-out forwards;
                    }
                    .completionist-t2-pill .ck {
                        stroke-dasharray: 20;
                    }
                    .completionist-t2-pill:hover .ck {
                        animation: comp-t2-draw 0.4s ease-out forwards;
                    }
                    .completionist-t2-pill .diamond-pulse {
                        transform-origin: 12px 12px;
                        animation: comp-t2-idle-diamond 5.8s ease-in-out infinite;
                    }
                    .completionist-t2-pill:hover .diamond-pulse {
                        animation: comp-t2-diamond 0.48s cubic-bezier(0.34, 1.56, 0.64, 1);
                    }
                    @keyframes comp-t2-shine {
                        0% { left: -100%; }
                        100% { left: 100%; }
                    }
                    @keyframes comp-t2-glint {
                        0%, 82% { left: -100%; }
                        100% { left: 100%; }
                    }
                    @keyframes comp-t2-idle-diamond {
                        0%, 76%, 100% { transform: scale(1); opacity: 0.65; }
                        85% { transform: scale(1.16); opacity: 0.95; }
                    }
                    @keyframes comp-t2-draw {
                        0% { stroke-dashoffset: 20; }
                        100% { stroke-dashoffset: 0; }
                    }
                    @keyframes comp-t2-diamond {
                        0% { transform: scale(1); }
                        50% { transform: scale(1.2); }
                        100% { transform: scale(1); }
                    }
                    @media (prefers-reduced-motion: reduce) {
                        .completionist-t2-pill, .completionist-t2-pill * { animation: none !important; transition: none !important; }
                    }
                `}
            </style>

            <div
                className="relative flex h-full w-full items-center justify-center gap-[0.24em] overflow-hidden pl-[0.44em] pr-[0.52em]"
                style={{
                    color: '#111827',
                    clipPath: chevronClip,
                    background:
                        'repeating-linear-gradient(90deg, rgba(255,255,255,0.12) 0 1px, transparent 1px 3px), linear-gradient(100deg, #e2e8f0 0%, #94a3b8 52%, #cbd5e1 100%)',
                }}
            >
                <div
                    className="shine-overlay pointer-events-none absolute top-0 z-0 h-full w-1/2"
                    style={shineStyle}
                />

                <svg
                    className="relative z-10 h-[0.46em] w-[0.46em] shrink-0"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                    <polygon
                        className="diamond-pulse"
                        points="12 2.5 21.5 12 12 21.5 2.5 12"
                        opacity=".65"
                    />
                    <path className="ck" pathLength="20" d="M8.2 12.3l2.5 2.5 5.1-5.4" />
                </svg>

                <span
                    className="relative z-10 text-[0.4em] font-extrabold uppercase leading-none tracking-widest"
                    style={{ textShadow: '0 1px 0 rgba(255, 255, 255, 0.45)' }}
                >
                    Completionist II
                </span>
            </div>
        </div>
    );
};

export default CompletionistT2Badge;