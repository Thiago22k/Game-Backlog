const CompletionistBadge = ({ className = '' }) => {
    return (
        <div
            className={`completionist-pill group relative inline-flex h-[0.8em] w-fit cursor-pointer items-center justify-center gap-[0.25em] overflow-hidden rounded-md border border-selection-border px-[0.4em] pb-[0.08em] shadow-sm transition-shadow duration-300 ${className}`}
            title="Stackd Completionist"
            style={{ color: '#0d1f17' }}
        >
            <style>
                {`
                    .completionist-pill:hover {
                        box-shadow: 0 0 10px rgba(152, 200, 174, 0.45);
                    }
                    .completionist-pill .bar-track,
                    .completionist-pill .bar-fill,
                    .completionist-pill .bar-glint {
                        -webkit-mask-image: repeating-linear-gradient(90deg, #000 0 calc(10% - 1px), transparent calc(10% - 1px) 10%);
                        mask-image: repeating-linear-gradient(90deg, #000 0 calc(10% - 1px), transparent calc(10% - 1px) 10%);
                    }
                    .completionist-pill .bar-track {
                        background: rgba(13, 31, 23, 0.3);
                    }
                    .completionist-pill .bar-fill {
                        background: #0d1f17;
                        transform-origin: left;
                    }
                    .completionist-pill .bar-glint {
                        background: linear-gradient(90deg, transparent 0%, rgba(235, 255, 245, 0.85) 50%, transparent 100%);
                        background-size: 35% 100%;
                        background-repeat: no-repeat;
                        background-position: -50% 0;
                        animation: completionist-idle-bar 6s ease-in-out infinite;
                    }
                    .completionist-pill:hover .bar-glint {
                        animation: none;
                        opacity: 0;
                    }
                    .completionist-pill:hover .bar-fill {
                        animation: completionist-fill 0.75s cubic-bezier(0.22, 1, 0.36, 1);
                    }
                    .completionist-pill .ck {
                        stroke-dasharray: 20;
                    }
                    .completionist-pill:hover .ck {
                        animation: completionist-draw 0.4s ease-out 0.45s backwards;
                    }
                    .completionist-pill .ring-pulse {
                        transform-origin: 12px 12px;
                        animation: completionist-idle-ring 6s ease-in-out infinite;
                    }
                    .completionist-pill:hover .ring-pulse {
                        animation: completionist-ring 0.5s ease-out 0.45s;
                    }
                    @keyframes completionist-idle-bar {
                        0%, 62% { background-position: -50% 0; }
                        84%, 100% { background-position: 150% 0; }
                    }
                    @keyframes completionist-idle-ring {
                        0%, 78%, 100% { transform: scale(1); opacity: 0.45; }
                        86% { transform: scale(1.16); opacity: 0.85; }
                    }
                    @keyframes completionist-fill {
                        from { transform: scaleX(0); }
                        to { transform: scaleX(1); }
                    }
                    @keyframes completionist-draw {
                        from { stroke-dashoffset: 20; }
                        to { stroke-dashoffset: 0; }
                    }
                    @keyframes completionist-ring {
                        0% { transform: scale(1); }
                        50% { transform: scale(1.18); }
                        100% { transform: scale(1); }
                    }
                    @media (prefers-reduced-motion: reduce) {
                        .completionist-pill * { animation: none !important; transition: none !important; }
                    }
                `}
            </style>

            <div
                className="absolute inset-0"
                style={{ background: 'linear-gradient(100deg, #98c8ae, #5f9a82)' }}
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
                <circle className="ring-pulse" cx="12" cy="12" r="9.5" opacity=".45" />
                <path className="ck" pathLength="20" d="M7.5 12.5l3 3 6-6.5" />
            </svg>
            <span className="relative z-10 text-[0.4em] font-extrabold uppercase leading-none tracking-widest">
                Completionist
            </span>

            <span className="bar-track pointer-events-none absolute bottom-[0.07em] left-[0.2em] right-[0.2em] z-10 h-[0.06em]" />
            <span className="bar-fill pointer-events-none absolute bottom-[0.07em] left-[0.2em] right-[0.2em] z-10 h-[0.06em]" />
            <span className="bar-glint pointer-events-none absolute bottom-[0.07em] left-[0.2em] right-[0.2em] z-10 h-[0.06em]" />
        </div>
    );
};

export default CompletionistBadge;