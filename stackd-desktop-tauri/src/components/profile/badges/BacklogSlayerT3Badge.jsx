const shineStyle = {
    background:
        'linear-gradient(to right, rgba(255, 255, 255, 0) 0%, rgba(255, 180, 190, 0.28) 50%, rgba(255, 255, 255, 0) 100%)',
    transform: 'skewX(-25deg)',
    left: '-100%',
};

const bladeClip = 'polygon(0.25em 0, 100% 0, calc(100% - 0.25em) 100%, 0 100%)';

// Dos mitades de la placa, cortadas por el tajo (la línea de corte va de 1.52em arriba a 1.3em abajo)
const cutLeft = 'polygon(0 0, 1.52em 0, 1.3em 100%, 0 100%)';
const cutRight = 'polygon(1.51em 0, 100% 0, 100% 100%, 1.29em 100%)';

// Chispas ámbar que saltan de la grieta: [left, top, dx, dy] en em
const sparks = [
    [1.45, 0.18, 0.3, -0.25],
    [1.38, 0.4, 0.45, -0.1],
    [1.3, 0.62, 0.2, 0.18],
    [1.5, 0.3, 0.5, -0.32],
    [1.35, 0.5, 0.3, 0.22],
];

// Placa completa (se dibuja dos veces: una por mitad)
const Plate = () => (
    <div
        className="flex h-full w-full p-[0.045em]"
        style={{
            background:
                'linear-gradient(135deg, #6a1a28 0%, #e8a0a8 35%, #b5273e 50%, #e8a0a8 65%, #6a1a28 100%)',
            clipPath: bladeClip,
        }}
    >
        <div
            className="relative flex h-full w-full items-center justify-center gap-[0.3em] overflow-hidden px-[0.62em]"
            style={{
                color: '#f2d6d9',
                clipPath: bladeClip,
                background:
                    'repeating-linear-gradient(135deg, rgba(255,255,255,0.03) 0 1px, transparent 1px 4px), linear-gradient(100deg, #0c0a0b 0%, #1a1214 55%, #080607 100%)',
                boxShadow: 'inset 0 0 0 0.022em rgba(232, 160, 168, 0.4)',
            }}
        >
            <div
                className="shine-overlay pointer-events-none absolute top-0 z-0 h-full w-1/2"
                style={shineStyle}
            />

            {/* Espadas cruzadas */}
            <svg
                className="relative z-10 h-[0.5em] w-[0.5em] shrink-0 overflow-visible"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
            >
                <g className="slayer3-clash">
                    <path d="M5 19L19 5" />
                    <path d="M5 5l14 14" />
                    <path d="M7.5 12.5l4 4" />
                    <path d="M16.5 12.5l-4 4" />
                </g>
            </svg>

            <span
                className="relative z-10 text-[0.4em] font-extrabold uppercase leading-none tracking-widest"
                style={{ textShadow: '0 1px 2px rgba(0, 0, 0, 0.8)' }}
            >
                Slayer III
            </span>

            {/* Conteo de cinco: cuatro marcas y la tachada */}
            <svg
                className="slayer3-tally relative z-10 shrink-0 overflow-visible"
                viewBox="0 0 20 20"
                style={{ width: '0.4em', height: '0.4em' }}
                fill="none"
                stroke="#ff6b81"
                strokeWidth="2.2"
                strokeLinecap="round"
            >
                {[0, 1, 2, 3].map((i) => (
                    <path key={i} style={{ '--i': i }} pathLength="14" d={`M${3 + 4 * i} 3L${3 + 4 * i} 17`} />
                ))}
                <path style={{ '--i': 4 }} pathLength="14" d="M0 16L17 5" />
            </svg>
        </div>
    </div>
);

const BacklogSlayerT3Badge = ({ className = '' }) => {
    return (
        <div
            className={`slayer3-pill group relative ml-[0.1em] mr-[0.12em] inline-flex h-[0.8em] w-fit cursor-pointer items-center transition-transform duration-200 hover:-translate-y-[0.04em] ${className}`}
            title="Stackd Backlog Slayer · Tier III"
        >
            <style>
                {`
                    .slayer3-pill .shine-overlay {
                        animation: slayer3-glint 7s ease-in-out infinite;
                    }
                    .slayer3-pill:hover .shine-overlay {
                        animation: slayer3-shine 0.7s ease-in-out forwards;
                    }

                    /* El tajo parte la placa: las mitades se separan y se cierran con un golpe */
                    .slayer3-pill .slayer3-a { animation: slayer3-a 7s ease-in-out infinite; }
                    .slayer3-pill .slayer3-b { animation: slayer3-b 7s ease-in-out infinite; }
                    .slayer3-pill:hover .slayer3-a { animation: slayer3-a-hover 0.6s ease-in-out; }
                    .slayer3-pill:hover .slayer3-b { animation: slayer3-b-hover 0.6s ease-in-out; }

                    /* Grieta al rojo */
                    .slayer3-pill .slayer3-rift { animation: slayer3-rift 7s ease-in-out infinite; }
                    .slayer3-pill:hover .slayer3-rift { animation: slayer3-rift-hover 0.6s ease-in-out; }

                    /* Chispas */
                    .slayer3-pill .slayer3-spark { animation: slayer3-spark 7s ease-out infinite; }
                    .slayer3-pill:hover .slayer3-spark { animation: slayer3-spark-hover 0.7s ease-out; }

                    /* Choque de espadas */
                    .slayer3-pill .slayer3-clash {
                        transform-origin: 12px 12px;
                        animation: slayer3-clash 7s ease-in-out infinite;
                    }
                    .slayer3-pill:hover .slayer3-clash { animation: slayer3-clash-hover 0.6s ease-in-out; }

                    /* Marcas de conteo */
                    .slayer3-pill .slayer3-tally path {
                        stroke-dasharray: 14;
                        stroke-dashoffset: 0;
                        animation: slayer3-tally 7s ease-in-out infinite;
                        animation-delay: calc(var(--i) * 0.08s);
                    }
                    .slayer3-pill:hover .slayer3-tally path {
                        animation: slayer3-tally-hover 0.3s ease-out backwards;
                        animation-delay: calc(var(--i) * 0.1s);
                    }

                    @keyframes slayer3-shine {
                        0% { left: -100%; }
                        100% { left: 100%; }
                    }
                    @keyframes slayer3-glint {
                        0%, 84% { left: -100%; }
                        100% { left: 100%; }
                    }
                    @keyframes slayer3-a {
                        0%, 72%, 92%, 100% { transform: none; }
                        75%, 82% { transform: translate(-0.07em, -0.05em); }
                        85% { transform: translate(0.012em, 0.01em); }
                        88% { transform: none; }
                    }
                    @keyframes slayer3-b {
                        0%, 72%, 92%, 100% { transform: none; }
                        75%, 82% { transform: translate(0.07em, 0.05em); }
                        85% { transform: translate(-0.012em, -0.01em); }
                        88% { transform: none; }
                    }
                    @keyframes slayer3-a-hover {
                        0%, 100% { transform: none; }
                        30%, 55% { transform: translate(-0.07em, -0.05em); }
                        75% { transform: translate(0.012em, 0.01em); }
                    }
                    @keyframes slayer3-b-hover {
                        0%, 100% { transform: none; }
                        30%, 55% { transform: translate(0.07em, 0.05em); }
                        75% { transform: translate(-0.012em, -0.01em); }
                    }
                    @keyframes slayer3-rift {
                        0%, 73% { opacity: 0; }
                        75%, 83% { opacity: 1; }
                        87%, 100% { opacity: 0; }
                    }
                    @keyframes slayer3-rift-hover {
                        0% { opacity: 0; }
                        30%, 55% { opacity: 1; }
                        80%, 100% { opacity: 0; }
                    }
                    @keyframes slayer3-spark {
                        0%, 74% { opacity: 0; transform: translate(0, 0); }
                        77% { opacity: 1; }
                        92%, 100% { opacity: 0; transform: translate(var(--dx), var(--dy)); }
                    }
                    @keyframes slayer3-spark-hover {
                        0% { opacity: 0; transform: translate(0, 0); }
                        15% { opacity: 1; }
                        100% { opacity: 0; transform: translate(var(--dx), var(--dy)); }
                    }
                    @keyframes slayer3-clash {
                        0%, 72%, 100% { transform: scale(1); }
                        76% { transform: scale(1.18) rotate(6deg); }
                        84% { transform: scale(1); }
                    }
                    @keyframes slayer3-clash-hover {
                        0%, 100% { transform: scale(1); }
                        40% { transform: scale(1.2) rotate(6deg); }
                    }
                    @keyframes slayer3-tally {
                        0%, 76%, 100% { stroke-dashoffset: 0; }
                        77% { stroke-dashoffset: 14; }
                        86% { stroke-dashoffset: 0; }
                    }
                    @keyframes slayer3-tally-hover {
                        from { stroke-dashoffset: 14; }
                    }
                    @media (prefers-reduced-motion: reduce) {
                        .slayer3-pill, .slayer3-pill * { animation: none !important; transition: none !important; }
                    }
                `}
            </style>

            {/* Grieta carmesí, visible solo cuando las mitades se separan */}
            <div
                className="slayer3-rift pointer-events-none absolute inset-0 z-0 opacity-0"
                style={{
                    clipPath: 'polygon(1.4em 0, 1.7em 0, 1.48em 100%, 1.18em 100%)',
                    background: 'linear-gradient(90deg, #7a1020, #ff7385 50%, #7a1020)',
                }}
            />

            {/* Mitad izquierda (en flujo, define el tamaño) */}
            <div className="slayer3-a relative z-[1] flex h-full" style={{ clipPath: cutLeft }}>
                <Plate />
            </div>

            {/* Mitad derecha (copia decorativa) */}
            <div
                className="slayer3-b absolute inset-0 z-[1] flex h-full"
                style={{ clipPath: cutRight }}
                aria-hidden="true"
            >
                <Plate />
            </div>

            {/* Cicatriz: hilo carmesí siempre visible */}
            <i
                className="pointer-events-none absolute inset-0 z-[6]"
                style={{
                    clipPath: 'polygon(1.5em 0, 1.53em 0, 1.31em 100%, 1.28em 100%)',
                    background: 'rgba(255, 107, 129, 0.6)',
                }}
            />

            {/* Chispas ámbar */}
            {sparks.map(([x, y, dx, dy], i) => (
                <i
                    key={i}
                    className="slayer3-spark pointer-events-none absolute z-[7] h-[0.06em] w-[0.06em] rounded-full opacity-0"
                    style={{
                        left: `${x}em`,
                        top: `${y}em`,
                        '--dx': `${dx}em`,
                        '--dy': `${dy}em`,
                        animationDelay: `${i * 0.04}s`,
                        background: '#ffb347',
                    }}
                />
            ))}
        </div>
    );
};

export default BacklogSlayerT3Badge;
