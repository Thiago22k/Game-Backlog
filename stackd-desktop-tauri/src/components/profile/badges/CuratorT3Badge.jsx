const ribbonClip = 'polygon(0 0, 100% 0, calc(100% - 0.2em) 50%, 100% 100%, 0 100%)';

// "+1" que suben desde detrás del badge (posición desde la derecha, retraso)
const plusOnes = [
    { right: '0.5em', delay: '0s' },
    { right: '1em', delay: '0.22s' },
    { right: '1.5em', delay: '0.1s' },
    { right: '2em', delay: '0.34s' },
    { right: '2.5em', delay: '0.16s' },
];

// Mosaico 2x2 de portadas
const tiles = [
    { x: 3, y: 3, opacity: 0.95 },
    { x: 13, y: 3, opacity: 0.5 },
    { x: 3, y: 13, opacity: 0.5 },
    { x: 13, y: 13, opacity: 0.95 },
];

const CuratorT3Badge = ({ className = '' }) => {
    return (
        <div
            className={`curator-t3-pill group relative inline-flex h-[0.8em] w-fit cursor-pointer items-center justify-center transition-transform duration-200 hover:-translate-y-[0.04em] ${className}`}
            title="Stackd Curator · Tier III"
        >
            <style>
                {`
                    /* +1: esporádico en reposo, ráfaga en hover */
                    .curator-t3-pill .plus-one {
                        animation: cur-t3-float 6.5s ease-out infinite;
                        animation-delay: var(--d);
                    }
                    .curator-t3-pill:hover .plus-one {
                        animation: cur-t3-float-hover 0.9s ease-out forwards;
                        animation-delay: var(--d);
                    }

                    /* Mosaico: se ilumina en secuencia; en hover cada cuadro salta */
                    .curator-t3-pill .tile {
                        transform-box: fill-box;
                        transform-origin: center;
                        animation: cur-t3-blink 6.5s ease-in-out infinite;
                        animation-delay: calc(var(--i) * 0.14s);
                    }
                    .curator-t3-pill:hover .tile {
                        animation: cur-t3-tile-hover 0.45s cubic-bezier(0.34, 1.56, 0.64, 1);
                        animation-delay: calc(var(--i) * 0.1s);
                    }

                    @keyframes cur-t3-float {
                        0%, 70% { opacity: 0; transform: translateY(0); }
                        76% { opacity: 1; }
                        100% { opacity: 0; transform: translateY(-0.75em); }
                    }
                    @keyframes cur-t3-float-hover {
                        0% { opacity: 0; transform: translateY(0); }
                        20% { opacity: 1; }
                        100% { opacity: 0; transform: translateY(-0.8em); }
                    }
                    @keyframes cur-t3-blink {
                        0%, 70%, 100% { opacity: 0.5; }
                        80% { opacity: 1; }
                    }
                    @keyframes cur-t3-tile-hover {
                        0% { transform: scale(1); }
                        50% { transform: scale(1.25); }
                        100% { transform: scale(1); }
                    }
                    @media (prefers-reduced-motion: reduce) {
                        .curator-t3-pill, .curator-t3-pill * { animation: none !important; transition: none !important; }
                    }
                `}
            </style>

            {/* +1 que salen desde detrás del marco */}
            {plusOnes.map((p) => (
                <span
                    key={p.right}
                    className="plus-one pointer-events-none absolute top-[0.14em] z-0 opacity-0"
                    style={{ right: p.right, '--d': p.delay }}
                >
                    <span
                        className="block text-[0.3em] font-bold leading-none"
                        style={{ color: '#f0c4de' }}
                    >
                        +1
                    </span>
                </span>
            ))}

            {/* Marco rosa biselado */}
            <div
                className="relative z-10 flex h-full w-full items-center justify-center p-[0.045em]"
                style={{
                    background: 'linear-gradient(135deg, #8c4a76 0%, #f0bedb 50%, #8c4a76 100%)',
                    clipPath: ribbonClip,
                }}
            >
                {/* Núcleo ciruela con textura */}
                <div
                    className="relative flex h-full w-full items-center justify-center gap-[0.24em] overflow-hidden pl-[0.44em] pr-[0.56em]"
                    style={{
                        color: '#f0c4de',
                        clipPath: ribbonClip,
                        background:
                            'repeating-linear-gradient(135deg, rgba(255,255,255,0.03) 0 1px, transparent 1px 4px), linear-gradient(100deg, #1d0f19 0%, #2e1727 55%, #170b13 100%)',
                    }}
                >
                    <svg
                        className="relative z-10 h-[0.5em] w-[0.5em] shrink-0 overflow-visible"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                    >
                        {tiles.map((t, i) => (
                            <rect
                                key={i}
                                className="tile"
                                style={{ '--i': i }}
                                x={t.x}
                                y={t.y}
                                width="8"
                                height="8"
                                rx="1.8"
                                fillOpacity={t.opacity}
                            />
                        ))}
                    </svg>

                    <span
                        className="relative z-10 text-[0.4em] font-extrabold uppercase leading-none tracking-widest"
                        style={{ textShadow: '0 1px 2px rgba(0, 0, 0, 0.7)' }}
                    >
                        Curator III
                    </span>
                </div>
            </div>
        </div>
    );
};

export default CuratorT3Badge;
