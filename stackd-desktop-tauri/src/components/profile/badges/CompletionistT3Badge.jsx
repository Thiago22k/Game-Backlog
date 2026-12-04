const chevronClip =
    'polygon(0 0, calc(100% - 0.22em) 0, 100% 50%, calc(100% - 0.22em) 100%, 0 100%, 0.14em 50%)';

const CompletionistT3Badge = ({ className = '' }) => {
    return (
        <div
            className={`completionist-t3-pill group relative inline-flex h-[0.8em] w-fit cursor-pointer items-center justify-center transition-transform duration-300 hover:-translate-y-[0.04em] ${className}`}
            title="Stackd Completionist · Tier III"
        >
            <style>
                {`
                    /* Shockwave angular exterior (esporádico en reposo + hover) */
                    .completionist-t3-pill .t3-shockwave {
                        animation: comp-t3-idle-wave 6.5s cubic-bezier(0.16, 1, 0.3, 1) infinite;
                    }
                    .completionist-t3-pill:hover .t3-shockwave {
                        animation: comp-t3-hover-wave 0.7s cubic-bezier(0.16, 1, 0.3, 1) forwards;
                    }

                    /* Estallido de rayos solares desde el hexágono */
                    .completionist-t3-pill .t3-sunburst {
                        transform-origin: 12px 12px;
                        animation: comp-t3-idle-sunburst 6.5s cubic-bezier(0.34, 1.56, 0.64, 1) infinite;
                    }
                    .completionist-t3-pill:hover .t3-sunburst {
                        animation: comp-t3-hover-sunburst 0.65s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
                    }

                    /* Hexágono con bounce + trazo del check */
                    .completionist-t3-pill .t3-hex {
                        transform-origin: 12px 12px;
                        animation: comp-t3-idle-bounce 6.5s cubic-bezier(0.34, 1.56, 0.64, 1) infinite;
                    }
                    .completionist-t3-pill:hover .t3-hex {
                        animation: comp-t3-hover-bounce 0.55s cubic-bezier(0.34, 1.56, 0.64, 1);
                    }
                    .completionist-t3-pill .ck {
                        stroke-dasharray: 20;
                    }
                    .completionist-t3-pill:hover .ck {
                        animation: comp-t3-draw 0.38s ease-out forwards;
                    }

                    @keyframes comp-t3-idle-wave {
                        0%, 74% { transform: scale(0.98); opacity: 0; }
                        79% { transform: scale(1); opacity: 0.85; }
                        94%, 100% { transform: scale(1.13, 1.32); opacity: 0; }
                    }
                    @keyframes comp-t3-idle-sunburst {
                        0%, 74% { transform: scale(0.75) rotate(0deg); opacity: 0; }
                        80% { transform: scale(1.3) rotate(30deg); opacity: 0.95; }
                        94%, 100% { transform: scale(1.42) rotate(45deg); opacity: 0; }
                    }
                    @keyframes comp-t3-idle-bounce {
                        0%, 74%, 100% { transform: scale(1); }
                        80% { transform: scale(1.2); }
                        87% { transform: scale(0.96); }
                    }

                    @keyframes comp-t3-draw {
                        0% { stroke-dashoffset: 20; }
                        100% { stroke-dashoffset: 0; }
                    }
                    @keyframes comp-t3-hover-wave {
                        0% { transform: scale(0.98); opacity: 0.95; }
                        100% { transform: scale(1.14, 1.34); opacity: 0; }
                    }
                    @keyframes comp-t3-hover-sunburst {
                        0% { transform: scale(0.75) rotate(0deg); opacity: 0; }
                        45% { transform: scale(1.34) rotate(30deg); opacity: 1; }
                        100% { transform: scale(1.45) rotate(45deg); opacity: 0; }
                    }
                    @keyframes comp-t3-hover-bounce {
                        0% { transform: scale(1); }
                        45% { transform: scale(1.24); }
                        75% { transform: scale(0.95); }
                        100% { transform: scale(1); }
                    }

                    @media (prefers-reduced-motion: reduce) {
                        .completionist-t3-pill, .completionist-t3-pill * { animation: none !important; transition: none !important; }
                    }
                `}
            </style>

            {/* Onda expansiva angular exterior (Shockwave) */}
            <span
                className="t3-shockwave pointer-events-none absolute -inset-[0.04em] z-0 opacity-0"
                style={{
                    background: 'linear-gradient(135deg, #fde047, #f3d078)',
                    clipPath: chevronClip,
                }}
            />

            {/* Marco dorado biselado */}
            <div
                className="relative z-10 flex h-full w-full items-center justify-center p-[0.055em]"
                style={{
                    background: 'linear-gradient(135deg, #9c7a32 0%, #f3d078 50%, #9c7a32 100%)',
                    clipPath: chevronClip,
                }}
            >
                {/* Núcleo Carbón con filigrana */}
                <div
                    className="relative flex h-full w-full items-center justify-center gap-[0.25em] overflow-hidden pl-[0.44em] pr-[0.52em]"
                    style={{
                        color: '#f3d078',
                        clipPath: chevronClip,
                        background:
                            'repeating-linear-gradient(90deg, rgba(255,255,255,0.03) 0 1px, transparent 1px 3px), linear-gradient(100deg, #16130f 0%, #262018 55%, #120f0c 100%)',
                    }}
                >
                    <svg
                        className="relative z-10 h-[0.48em] w-[0.48em] shrink-0 overflow-visible"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <g className="t3-sunburst" strokeWidth="2" opacity="0">
                            <path d="M12 0.8v2.2M12 21v2.2M0.8 12H3M21 12h2.2M4.1 4.1l1.6 1.6M18.3 18.3l1.6 1.6M19.9 4.1l-1.6 1.6M5.7 18.3l-1.6 1.6" />
                        </g>

                        <g className="t3-hex">
                            <polygon
                                points="12 2.5 20.2 7.25 20.2 16.75 12 21.5 3.8 16.75 3.8 7.25"
                                strokeWidth="2.1"
                                opacity="0.82"
                            />
                            <path
                                className="ck"
                                pathLength="20"
                                d="M8.2 12.3l2.6 2.6 5.1-5.4"
                                strokeWidth="2.5"
                            />
                        </g>
                    </svg>

                    <span
                        className="relative z-10 text-[0.4em] font-extrabold uppercase leading-none tracking-widest"
                        style={{ textShadow: '0 1px 2px rgba(0, 0, 0, 0.7)' }}
                    >
                        Completionist III
                    </span>
                </div>
            </div>
        </div>
    );
};

export default CompletionistT3Badge;