const shineStyle = {
    background:
        'linear-gradient(to right, rgba(255, 255, 255, 0) 0%, rgba(255, 206, 214, 0.5) 50%, rgba(255, 255, 255, 0) 100%)',
    transform: 'skewX(-25deg)',
    left: '-100%',
};

// Placa en diagonal, como una hoja
const bladeClip = 'polygon(0.25em 0, 100% 0, calc(100% - 0.25em) 100%, 0 100%)';

const BacklogSlayerBadge = ({ className = '' }) => {
    return (
        <div
            className={`slayer1-pill group relative ml-[0.1em] mr-[0.12em] inline-flex h-[0.8em] w-fit cursor-pointer items-center transition-transform duration-200 hover:-translate-y-[0.04em] ${className}`}
            title="Stackd Backlog Slayer · Tier I"
        >
            <style>
                {`
                    .slayer1-pill .shine-overlay {
                        animation: slayer1-glint 7s ease-in-out infinite;
                    }
                    .slayer1-pill:hover .shine-overlay {
                        animation: slayer1-shine 0.7s ease-in-out forwards;
                    }

                    /* Estocada de la daga */
                    .slayer1-pill .slayer1-dagger {
                        animation: slayer1-stab 7s ease-in-out infinite;
                    }
                    .slayer1-pill:hover .slayer1-dagger {
                        animation: slayer1-stab-hover 0.5s ease-in-out;
                    }
                    .slayer1-pill .slayer1-nick {
                        transform-box: fill-box;
                        transform-origin: center;
                        opacity: 0;
                        animation: slayer1-nick 7s ease-out infinite;
                    }
                    .slayer1-pill:hover .slayer1-nick {
                        animation: slayer1-nick-hover 0.5s ease-out;
                    }

                    /* Marca de conteo */
                    .slayer1-pill .slayer1-tally path {
                        stroke-dasharray: 14;
                        stroke-dashoffset: 0;
                        animation: slayer1-tally 7s ease-in-out infinite;
                        animation-delay: calc(var(--i) * 0.08s);
                    }
                    .slayer1-pill:hover .slayer1-tally path {
                        animation: slayer1-tally-hover 0.3s ease-out backwards;
                        animation-delay: calc(var(--i) * 0.1s);
                    }

                    @keyframes slayer1-shine {
                        0% { left: -100%; }
                        100% { left: 100%; }
                    }
                    @keyframes slayer1-glint {
                        0%, 84% { left: -100%; }
                        100% { left: 100%; }
                    }
                    @keyframes slayer1-stab {
                        0%, 72% { transform: translate(0, 0); }
                        76% { transform: translate(-1.4px, 1.4px); }
                        80% { transform: translate(2.8px, -2.8px); }
                        90%, 100% { transform: translate(0, 0); }
                    }
                    @keyframes slayer1-stab-hover {
                        0% { transform: translate(0, 0); }
                        30% { transform: translate(-1.4px, 1.4px); }
                        60% { transform: translate(2.8px, -2.8px); }
                        100% { transform: translate(0, 0); }
                    }
                    @keyframes slayer1-nick {
                        0%, 79% { opacity: 0; transform: scale(0.3); }
                        82% { opacity: 1; transform: scale(1.2); }
                        92%, 100% { opacity: 0; transform: scale(1.8); }
                    }
                    @keyframes slayer1-nick-hover {
                        0%, 55% { opacity: 0; transform: scale(0.3); }
                        65% { opacity: 1; transform: scale(1.2); }
                        100% { opacity: 0; transform: scale(1.8); }
                    }
                    @keyframes slayer1-tally {
                        0%, 76%, 100% { stroke-dashoffset: 0; }
                        77% { stroke-dashoffset: 14; }
                        86% { stroke-dashoffset: 0; }
                    }
                    @keyframes slayer1-tally-hover {
                        from { stroke-dashoffset: 14; }
                    }
                    @media (prefers-reduced-motion: reduce) {
                        .slayer1-pill, .slayer1-pill * { animation: none !important; transition: none !important; }
                    }
                `}
            </style>

            {/* Marco de hierro */}
            <div
                className="flex h-full w-full p-[0.045em]"
                style={{ background: 'rgba(176, 186, 198, 0.45)', clipPath: bladeClip }}
            >
                {/* Placa */}
                <div
                    className="relative flex h-full w-full items-center justify-center gap-[0.2em] overflow-hidden px-[0.62em]"
                    style={{
                        color: '#0f1317',
                        clipPath: bladeClip,
                        background:
                            'repeating-linear-gradient(135deg, rgba(255,255,255,0.07) 0 1px, transparent 1px 4px), linear-gradient(100deg, #aab3bd 0%, #6a737e 52%, #98a1ab 100%)',
                    }}
                >
                    <div
                        className="shine-overlay pointer-events-none absolute top-0 z-0 h-full w-1/2"
                        style={shineStyle}
                    />

                    {/* Daga */}
                    <svg
                        className="relative z-10 h-[0.5em] w-[0.5em] shrink-0 overflow-visible"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <g className="slayer1-dagger">
                            <path d="M5.8 18.2L11.3 12.7" />
                            <path d="M9.5 10.9l3.6 3.6" />
                            <path d="M10.2 11.6L19 5l-6.6 8.8z" fill="currentColor" strokeWidth="1.4" />
                            <circle cx="4.8" cy="19.2" r="1.2" />
                        </g>
                        <circle className="slayer1-nick" cx="20.2" cy="3.8" r="1.8" fill="#c4344a" stroke="none" />
                    </svg>

                    <span
                        className="relative z-10 text-[0.4em] font-extrabold uppercase leading-none tracking-widest"
                        style={{ textShadow: '0 1px 0 rgba(255, 255, 255, 0.3)' }}
                    >
                        Slayer
                    </span>

                    {/* Una marca de conteo */}
                    <svg
                        className="slayer1-tally relative z-10 shrink-0 overflow-visible"
                        viewBox="0 0 5 20"
                        style={{ width: '0.16em', height: '0.4em' }}
                        fill="none"
                        stroke="#8c1a2e"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                    >
                        <path style={{ '--i': 0 }} pathLength="14" d="M3 3L3 17" />
                    </svg>
                </div>
            </div>
        </div>
    );
};

export default BacklogSlayerBadge;
