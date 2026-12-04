const shineStyle = {
    background:
        'linear-gradient(to right, rgba(255, 255, 255, 0) 0%, rgba(255, 244, 224, 0.45) 50%, rgba(255, 255, 255, 0) 100%)',
    transform: 'skewX(-25deg)',
    left: '-100%',
};

const chevronClip =
    'polygon(0 0, calc(100% - 0.22em) 0, 100% 50%, calc(100% - 0.22em) 100%, 0 100%, 0.14em 50%)';

const CompletionistBadge = ({ className = '' }) => {
    return (
        <div
            className={`completionist-t1-pill group relative inline-flex h-[0.8em] w-fit cursor-pointer items-center justify-center p-[0.045em] transition-transform duration-200 hover:-translate-y-[0.04em] ${className}`}
            title="Stackd Completionist · Tier I"
            style={{
                background: 'rgba(246, 211, 173, 0.45)',
                clipPath: chevronClip,
            }}
        >
            <style>
                {`
                    .completionist-t1-pill .shine-overlay {
                        animation: comp-t1-glint 7s ease-in-out infinite;
                    }
                    .completionist-t1-pill:hover .shine-overlay {
                        animation: comp-t1-shine 0.75s ease-in-out forwards;
                    }
                    .completionist-t1-pill .ck {
                        stroke-dasharray: 20;
                    }
                    .completionist-t1-pill:hover .ck {
                        animation: comp-t1-draw 0.4s ease-out forwards;
                    }
                    .completionist-t1-pill .ring-pulse {
                        transform-origin: 12px 12px;
                        animation: comp-t1-idle-ring 6s ease-in-out infinite;
                    }
                    .completionist-t1-pill:hover .ring-pulse {
                        animation: comp-t1-ring 0.45s cubic-bezier(0.34, 1.56, 0.64, 1);
                    }
                    @keyframes comp-t1-shine {
                        0% { left: -100%; }
                        100% { left: 100%; }
                    }
                    @keyframes comp-t1-glint {
                        0%, 84% { left: -100%; }
                        100% { left: 100%; }
                    }
                    @keyframes comp-t1-idle-ring {
                        0%, 78%, 100% { transform: scale(1); opacity: 0.55; }
                        86% { transform: scale(1.15); opacity: 0.9; }
                    }
                    @keyframes comp-t1-draw {
                        0% { stroke-dashoffset: 20; }
                        100% { stroke-dashoffset: 0; }
                    }
                    @keyframes comp-t1-ring {
                        0% { transform: scale(1); }
                        50% { transform: scale(1.18); }
                        100% { transform: scale(1); }
                    }
                    @media (prefers-reduced-motion: reduce) {
                        .completionist-t1-pill, .completionist-t1-pill * { animation: none !important; transition: none !important; }
                    }
                `}
            </style>

            <div
                className="relative flex h-full w-full items-center justify-center gap-[0.24em] overflow-hidden pl-[0.44em] pr-[0.52em]"
                style={{
                    color: '#1f1206',
                    clipPath: chevronClip,
                    background:
                        'repeating-linear-gradient(90deg, rgba(255,255,255,0.07) 0 1px, transparent 1px 3px), linear-gradient(100deg, #e5b887 0%, #b57c47 52%, #d6a16e 100%)',
                }}
            >
                <div
                    className="shine-overlay pointer-events-none absolute top-0 z-0 h-full w-1/2"
                    style={shineStyle}
                />

                <svg
                    className="relative z-10 h-[0.45em] w-[0.45em] shrink-0"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                    <circle className="ring-pulse" cx="12" cy="12" r="9" opacity=".55" />
                    <path className="ck" pathLength="20" d="M8 12.4l2.7 2.7 5.5-5.8" />
                </svg>

                <span
                    className="relative z-10 text-[0.4em] font-extrabold uppercase leading-none tracking-widest"
                    style={{ textShadow: '0 1px 0 rgba(255, 255, 255, 0.35)' }}
                >
                    Completionist
                </span>
            </div>
        </div>
    );
};

export default CompletionistBadge;