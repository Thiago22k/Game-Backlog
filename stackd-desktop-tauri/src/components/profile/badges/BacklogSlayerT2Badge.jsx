const shineStyle = {
    background:
        'linear-gradient(to right, rgba(255, 255, 255, 0) 0%, rgba(255, 200, 208, 0.3) 50%, rgba(255, 255, 255, 0) 100%)',
    transform: 'skewX(-25deg)',
    left: '-100%',
};

const bladeClip = 'polygon(0.25em 0, 100% 0, calc(100% - 0.25em) 100%, 0 100%)';

const BacklogSlayerT2Badge = ({ className = '' }) => {
    return (
        <div
            className={`slayer2-pill group relative ml-[0.1em] mr-[0.12em] inline-flex h-[0.8em] w-fit cursor-pointer items-center transition-transform duration-200 hover:-translate-y-[0.04em] ${className}`}
            title="Stackd Backlog Slayer · Tier II"
        >
            <style>
                {`
                    .slayer2-pill .shine-overlay {
                        animation: slayer2-glint 7s ease-in-out infinite;
                    }
                    .slayer2-pill:hover .shine-overlay {
                        animation: slayer2-shine 0.7s ease-in-out forwards;
                    }

                    /* Espada y estela */
                    .slayer2-pill .slayer2-sword {
                        transform-origin: 5px 19px;
                        animation: slayer2-swing 7s cubic-bezier(0.5, 0, 0.3, 1) infinite;
                    }
                    .slayer2-pill:hover .slayer2-sword {
                        animation: slayer2-swing-hover 0.6s ease-in-out;
                    }
                    .slayer2-pill .slayer2-trail {
                        stroke-dasharray: 30;
                        stroke-dashoffset: 30;
                        opacity: 0;
                        animation: slayer2-trail 7s ease-in-out infinite;
                    }
                    .slayer2-pill:hover .slayer2-trail {
                        animation: slayer2-trail-hover 0.6s ease-in-out;
                    }

                    /* Marcas de conteo */
                    .slayer2-pill .slayer2-tally path {
                        stroke-dasharray: 14;
                        stroke-dashoffset: 0;
                        animation: slayer2-tally 7s ease-in-out infinite;
                        animation-delay: calc(var(--i) * 0.08s);
                    }
                    .slayer2-pill:hover .slayer2-tally path {
                        animation: slayer2-tally-hover 0.3s ease-out backwards;
                        animation-delay: calc(var(--i) * 0.1s);
                    }

                    @keyframes slayer2-shine {
                        0% { left: -100%; }
                        100% { left: 100%; }
                    }
                    @keyframes slayer2-glint {
                        0%, 84% { left: -100%; }
                        100% { left: 100%; }
                    }
                    @keyframes slayer2-swing {
                        0%, 70% { transform: rotate(0deg); }
                        74% { transform: rotate(-24deg); }
                        80% { transform: rotate(18deg); }
                        88%, 100% { transform: rotate(0deg); }
                    }
                    @keyframes slayer2-swing-hover {
                        0% { transform: rotate(0deg); }
                        25% { transform: rotate(-24deg); }
                        55% { transform: rotate(18deg); }
                        100% { transform: rotate(0deg); }
                    }
                    @keyframes slayer2-trail {
                        0%, 73% { stroke-dashoffset: 30; opacity: 0; }
                        76% { opacity: 1; }
                        84% { stroke-dashoffset: 0; opacity: 1; }
                        92%, 100% { stroke-dashoffset: 0; opacity: 0; }
                    }
                    @keyframes slayer2-trail-hover {
                        0% { stroke-dashoffset: 30; opacity: 0; }
                        20% { opacity: 1; }
                        55% { stroke-dashoffset: 0; opacity: 1; }
                        100% { stroke-dashoffset: 0; opacity: 0; }
                    }
                    @keyframes slayer2-tally {
                        0%, 76%, 100% { stroke-dashoffset: 0; }
                        77% { stroke-dashoffset: 14; }
                        86% { stroke-dashoffset: 0; }
                    }
                    @keyframes slayer2-tally-hover {
                        from { stroke-dashoffset: 14; }
                    }
                    @media (prefers-reduced-motion: reduce) {
                        .slayer2-pill, .slayer2-pill * { animation: none !important; transition: none !important; }
                    }
                `}
            </style>

            {/* Marco de acero */}
            <div
                className="flex h-full w-full p-[0.045em]"
                style={{
                    background: 'linear-gradient(135deg, #59667a, #d5dde8 45%, #59667a)',
                    clipPath: bladeClip,
                }}
            >
                {/* Placa de acero con filo carmesí a la izquierda */}
                <div
                    className="relative flex h-full w-full items-center justify-center gap-[0.2em] overflow-hidden px-[0.62em]"
                    style={{
                        color: '#e4eaf2',
                        clipPath: bladeClip,
                        background:
                            'linear-gradient(90deg, rgba(217,74,94,0.28), transparent 0.7em), repeating-linear-gradient(135deg, rgba(255,255,255,0.03) 0 1px, transparent 1px 4px), linear-gradient(100deg, #2b3340 0%, #3c4756 55%, #232a35 100%)',
                        boxShadow: 'inset 0 0 0 0.022em rgba(213, 221, 232, 0.28)',
                    }}
                >
                    <div
                        className="shine-overlay pointer-events-none absolute top-0 z-0 h-full w-1/2"
                        style={shineStyle}
                    />

                    {/* Espada con estela */}
                    <svg
                        className="relative z-10 h-[0.5em] w-[0.5em] shrink-0 overflow-visible"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <path
                            className="slayer2-trail"
                            pathLength="30"
                            d="M7 6Q17 5 19 16"
                            stroke="#d94a5e"
                            strokeWidth="2"
                        />
                        <g className="slayer2-sword">
                            <path d="M6 18L18 6" />
                            <path d="M7.5 11.5l5 5" />
                            <circle cx="4.5" cy="19.5" r="1.3" />
                        </g>
                    </svg>

                    <span
                        className="relative z-10 text-[0.4em] font-extrabold uppercase leading-none tracking-widest"
                        style={{ textShadow: '0 1px 2px rgba(0, 0, 0, 0.7)' }}
                    >
                        Slayer II
                    </span>

                    {/* Tres marcas de conteo */}
                    <svg
                        className="slayer2-tally relative z-10 shrink-0 overflow-visible"
                        viewBox="0 0 13 20"
                        style={{ width: '0.36em', height: '0.4em' }}
                        fill="none"
                        stroke="#d94a5e"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                    >
                        {[0, 1, 2].map((i) => (
                            <path key={i} style={{ '--i': i }} pathLength="14" d={`M${3 + 4 * i} 3L${3 + 4 * i} 17`} />
                        ))}
                    </svg>
                </div>
            </div>
        </div>
    );
};

export default BacklogSlayerT2Badge;
