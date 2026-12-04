const shineStyle = {
    background:
        'linear-gradient(to right, rgba(255, 255, 255, 0) 0%, rgba(190, 255, 240, 0.25) 50%, rgba(255, 255, 255, 0) 100%)',
    transform: 'skewX(-25deg)',
    left: '-100%',
};

// Un punto por sesión registrada (coral, ámbar, menta)
const sessionDots = ['#e8786a', '#e6b85a', '#6fd1a5'];

const DesktopPioneerBadge = ({ className = '' }) => {
    return (
        <div
            className={`desktop-pill group relative mx-[0.1em] mt-[0.08em] inline-flex h-[0.8em] w-fit cursor-pointer items-center align-middle transition-transform duration-200 hover:-translate-y-[0.04em] ${className}`}
            title="Stackd Desktop Pioneer · 3 sesiones válidas con Stackd Desktop"
        >
            <style>
                {`
                    .desktop-pill .shine-overlay {
                        animation: desktop-glint 7s ease-in-out infinite;
                    }
                    .desktop-pill:hover .shine-overlay {
                        animation: desktop-shine 0.7s ease-in-out forwards;
                    }

                    /* Puntos de sesión: se encienden en cadena */
                    .desktop-pill .desktop-dot {
                        background: #44605d;
                        animation: desktop-dot 7s ease-in-out infinite;
                        animation-delay: calc(var(--i) * 0.14s);
                    }
                    .desktop-pill:hover .desktop-dot {
                        animation: desktop-dot-hover 1s ease-in-out;
                        animation-delay: calc(var(--i) * 0.12s);
                    }

                    /* Selección de la palabra con cursor de texto */
                    .desktop-pill .desktop-sel {
                        transform: scaleX(0);
                        transform-origin: left;
                        opacity: 0;
                        animation: desktop-sel 7s ease-in-out infinite;
                    }
                    .desktop-pill .desktop-cursor {
                        opacity: 0;
                        animation: desktop-cursor 7s ease-in-out infinite;
                    }
                    .desktop-pill:hover .desktop-sel {
                        animation: desktop-sel-hover 1s ease-in-out;
                    }
                    .desktop-pill:hover .desktop-cursor {
                        animation: desktop-cursor-hover 1s ease-in-out;
                    }

                    @keyframes desktop-shine {
                        0% { left: -100%; }
                        100% { left: 100%; }
                    }
                    @keyframes desktop-glint {
                        0%, 84% { left: -100%; }
                        100% { left: 100%; }
                    }
                    @keyframes desktop-dot {
                        0%, 72%, 100% { background: #44605d; }
                        78%, 90% { background: var(--c); }
                    }
                    @keyframes desktop-dot-hover {
                        0%, 100% { background: #44605d; }
                        40%, 60% { background: var(--c); }
                    }
                    @keyframes desktop-sel {
                        0%, 71% { opacity: 0; transform: scaleX(0); }
                        72% { opacity: 1; transform: scaleX(0); }
                        84% { opacity: 1; transform: scaleX(1); }
                        92% { opacity: 1; transform: scaleX(1); }
                        96%, 100% { opacity: 0; transform: scaleX(1); }
                    }
                    @keyframes desktop-cursor {
                        0%, 69% { opacity: 0; left: -0.14em; }
                        71% { opacity: 1; left: -0.14em; }
                        84%, 92% { opacity: 1; left: calc(100% + 0.14em); }
                        96%, 100% { opacity: 0; left: calc(100% + 0.14em); }
                    }
                    @keyframes desktop-sel-hover {
                        0% { opacity: 0; transform: scaleX(0); }
                        5% { opacity: 1; transform: scaleX(0); }
                        55% { opacity: 1; transform: scaleX(1); }
                        80% { opacity: 1; transform: scaleX(1); }
                        100% { opacity: 0; transform: scaleX(1); }
                    }
                    @keyframes desktop-cursor-hover {
                        0% { opacity: 0; left: -0.14em; }
                        5% { opacity: 1; left: -0.14em; }
                        55%, 80% { opacity: 1; left: calc(100% + 0.14em); }
                        100% { opacity: 0; left: calc(100% + 0.14em); }
                    }
                    @media (prefers-reduced-motion: reduce) {
                        .desktop-pill, .desktop-pill * { animation: none !important; transition: none !important; }
                    }
                `}
            </style>

            {/* Marco menta */}
            <div
                className="flex h-full w-full p-[0.045em]"
                style={{
                    background: 'linear-gradient(135deg, #5f8f8c, #d6eeea 45%, #5f8f8c)',
                    borderRadius: '0.15em',
                }}
            >
                {/* Ventana */}
                <div
                    className="relative flex h-full w-full flex-col overflow-hidden"
                    style={{
                        color: '#dff3ef',
                        borderRadius: '0.105em',
                        background: 'linear-gradient(100deg, #0f2321 0%, #17302d 55%, #0b1b19 100%)',
                        boxShadow: 'inset 0 0 0 0.02em rgba(214, 238, 234, 0.25)',
                    }}
                >
                    <div
                        className="shine-overlay pointer-events-none absolute top-0 z-0 h-full w-1/2"
                        style={shineStyle}
                    />

                    {/* Barra de título con un punto por sesión */}
                    <div
                        className="relative z-[5] flex h-[0.2em] items-center gap-[0.06em] px-[0.12em]"
                        style={{
                            background: 'rgba(255, 255, 255, 0.07)',
                            borderBottom: '1px solid rgba(214, 238, 234, 0.16)',
                        }}
                    >
                        {sessionDots.map((color, i) => (
                            <i
                                key={color}
                                className="desktop-dot block h-[0.07em] w-[0.07em] rounded-full"
                                style={{ '--i': i, '--c': color }}
                            />
                        ))}
                    </div>

                    {/* Palabra seleccionada por el cursor */}
                    <div className="relative flex flex-1 items-center justify-center px-[0.6em]">
                        <span className="relative inline-block text-[0.4em] leading-none">
                            <i
                                className="desktop-sel pointer-events-none absolute -bottom-[0.16em] -left-[0.14em] -right-[0.14em] -top-[0.2em] z-[5]"
                                style={{
                                    borderRadius: '0.12em',
                                    background: 'rgba(90, 214, 188, 0.4)',
                                    boxShadow: 'inset 0 0 0 1px rgba(150, 240, 222, 0.35)',
                                }}
                            />
                            <span
                                className="relative z-10 block text-[1em] font-extrabold uppercase leading-none tracking-widest"
                                style={{ textShadow: '0 1px 2px rgba(0, 0, 0, 0.6)' }}
                            >
                                Desktop
                            </span>
                            <svg
                                className="desktop-cursor pointer-events-none absolute z-[12] overflow-visible"
                                viewBox="0 0 6 16"
                                fill="none"
                                stroke="#ffffff"
                                strokeWidth="1.3"
                                strokeLinecap="round"
                                style={{
                                    top: '50%',
                                    left: '-0.14em',
                                    width: '0.55em',
                                    height: '1.75em',
                                    margin: '-0.88em 0 0 -0.27em',
                                    filter: 'drop-shadow(0 0 0.12em rgba(0, 0, 0, 0.8))',
                                }}
                            >
                                <path d="M1 1h4M3 1v14M1 15h4" />
                            </svg>
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DesktopPioneerBadge;
