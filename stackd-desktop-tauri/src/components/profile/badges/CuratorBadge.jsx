const shineStyle = {
    background:
        'linear-gradient(to right, rgba(255, 255, 255, 0) 0%, rgba(255, 240, 222, 0.45) 50%, rgba(255, 255, 255, 0) 100%)',
    transform: 'skewX(-25deg)',
    left: '-100%',
};

// Marcapáginas: cola en V en el extremo derecho
const ribbonClip = 'polygon(0 0, 100% 0, calc(100% - 0.2em) 50%, 100% 100%, 0 100%)';

const CuratorBadge = ({ className = '' }) => {
    return (
        <div
            className={`curator-t1-pill group relative inline-flex h-[0.8em] w-fit cursor-pointer items-center justify-center p-[0.045em] transition-transform duration-200 hover:-translate-y-[0.04em] ${className}`}
            title="Stackd Curator · Tier I"
            style={{
                background: 'rgba(222, 168, 118, 0.45)',
                clipPath: ribbonClip,
            }}
        >
            <style>
                {`
                    .curator-t1-pill .shine-overlay {
                        animation: cur-t1-glint 7s ease-in-out infinite;
                    }
                    .curator-t1-pill:hover .shine-overlay {
                        animation: cur-t1-shine 0.75s ease-in-out forwards;
                    }
                    .curator-t1-pill .plus-sign {
                        transform-origin: 12px 12px;
                        animation: cur-t1-plus 5.8s ease-in-out infinite;
                    }
                    .curator-t1-pill:hover .plus-sign {
                        animation: cur-t1-plus-hover 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
                    }
                    @keyframes cur-t1-shine {
                        0% { left: -100%; }
                        100% { left: 100%; }
                    }
                    @keyframes cur-t1-glint {
                        0%, 84% { left: -100%; }
                        100% { left: 100%; }
                    }
                    @keyframes cur-t1-plus {
                        0%, 74% { transform: rotate(0deg); }
                        86%, 100% { transform: rotate(90deg); }
                    }
                    @keyframes cur-t1-plus-hover {
                        from { transform: rotate(0deg); }
                        to { transform: rotate(180deg) scale(1.15); }
                    }
                    @media (prefers-reduced-motion: reduce) {
                        .curator-t1-pill, .curator-t1-pill * { animation: none !important; transition: none !important; }
                    }
                `}
            </style>

            <div
                className="relative flex h-full w-full items-center justify-center gap-[0.24em] overflow-hidden pl-[0.44em] pr-[0.56em]"
                style={{
                    color: '#2a1505',
                    clipPath: ribbonClip,
                    background:
                        'repeating-linear-gradient(135deg, rgba(255,255,255,0.07) 0 1px, transparent 1px 4px), linear-gradient(100deg, #d9a574 0%, #a8683a 52%, #c58a58 100%)',
                }}
            >
                <div
                    className="shine-overlay pointer-events-none absolute top-0 z-0 h-full w-1/2"
                    style={shineStyle}
                />

                <svg
                    className="relative z-10 h-[0.54em] w-[0.54em] shrink-0 overflow-visible"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                    <rect x="2.5" y="2.5" width="19" height="19" rx="4" />
                    <path className="plus-sign" d="M12 7.5v9M7.5 12h9" />
                </svg>

                <span
                    className="relative z-10 text-[0.4em] font-extrabold uppercase leading-none tracking-widest"
                    style={{ textShadow: '0 1px 0 rgba(255, 255, 255, 0.3)' }}
                >
                    Curator
                </span>
            </div>
        </div>
    );
};

export default CuratorBadge;
