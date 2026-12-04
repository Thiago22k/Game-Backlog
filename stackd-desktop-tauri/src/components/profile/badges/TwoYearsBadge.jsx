// Sello festoneado de 24 puntas (viewBox 100x100)
const rosettePoints = Array.from({ length: 48 }, (_, i) => {
    const a = (Math.PI * i) / 24 - Math.PI / 2;
    const r = i % 2 ? 44 : 50;
    return `${(50 + r * Math.cos(a)).toFixed(1)},${(50 + r * Math.sin(a)).toFixed(1)}`;
}).join(' ');

// Laurel: dos ramas que parten de abajo y suben por cada lado (viewBox -16 -16 132 132)
const LAUREL_R = 56;
const polar = (deg) => [
    50 + LAUREL_R * Math.cos((deg * Math.PI) / 180),
    50 + LAUREL_R * Math.sin((deg * Math.PI) / 180),
];
const branches = [
    { from: 100, to: 232, sweep: 1, dir: 1 },
    { from: 80, to: -52, sweep: 0, dir: -1 },
].map((b) => {
    const [x1, y1] = polar(b.from);
    const [x2, y2] = polar(b.to);
    return {
        d: `M${x1.toFixed(1)} ${y1.toFixed(1)} A${LAUREL_R} ${LAUREL_R} 0 0 ${b.sweep} ${x2.toFixed(1)} ${y2.toFixed(1)}`,
        leaves: Array.from({ length: 7 }, (_, k) => {
            const t = b.from + b.dir * k * 22;
            const [cx, cy] = polar(t);
            const rot = b.dir === 1 ? t + 90 - 20 : t - 90 + 20;
            return { k, cx: cx.toFixed(1), cy: cy.toFixed(1), rot: rot.toFixed(1) };
        }),
    };
});

// Placa con las dos esquinas derechas cortadas (igual que 1 YEAR)
const plateClip =
    'polygon(0 0, calc(100% - 0.16em) 0, 100% 0.16em, 100% calc(100% - 0.16em), calc(100% - 0.16em) 100%, 0 100%)';

const shineStyle = {
    background:
        'linear-gradient(to right, rgba(255, 255, 255, 0) 0%, rgba(255, 244, 214, 0.32) 50%, rgba(255, 255, 255, 0) 100%)',
    transform: 'skewX(-25deg)',
    left: '-100%',
};

// Cintas azul noche con filo dorado
const ribbonStyle = {
    background: 'linear-gradient(90deg, #1f2c45, #34476e)',
    clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 84%, 0 100%)',
    boxShadow: 'inset 0.035em 0 0 #c9a85c, inset -0.035em 0 0 #c9a85c',
};

const TwoYearsBadge = ({ className = '' }) => {
    return (
        <div
            className={`years2-pill group relative mb-[0.42em] ml-[0.3em] inline-flex h-[0.8em] w-fit cursor-pointer items-center transition-transform duration-200 hover:-translate-y-[0.04em] ${className}`}
            title="Stackd · 2 años"
        >
            <style>
                {`
                    /* Destello de la placa */
                    .years2-pill .shine-overlay {
                        animation: years2-glint 7s ease-in-out infinite;
                    }
                    .years2-pill:hover .shine-overlay {
                        animation: years2-shine 0.75s ease-in-out forwards;
                    }

                    /* Medallón fijo (las cintas nunca quedan a la vista) */
                    .years2-pill .years2-seal {
                        transition: transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
                    }
                    .years2-pill:hover .years2-seal {
                        transform: scale(1.08) rotate(-8deg);
                    }

                    /* El "2" gira sobre el medallón */
                    .years2-pill .years2-num {
                        animation: years2-spin 7s ease-in-out infinite;
                    }
                    .years2-pill:hover .years2-num {
                        animation: years2-spin-hover 0.9s ease-in-out;
                    }

                    /* Laurel que se ilumina hoja por hoja desde abajo */
                    .years2-pill .years2-leaf {
                        fill: #bf9f57;
                        animation: years2-leaf 7s ease-in-out infinite;
                        animation-delay: calc(var(--i) * 0.07s);
                    }
                    .years2-pill:hover .years2-leaf {
                        animation: years2-leaf-hover 1s ease-in-out;
                        animation-delay: calc(var(--i) * 0.06s);
                    }

                    /* Cintas que se mecen */
                    .years2-pill .rib-a {
                        transform: rotate(9deg);
                        animation: years2-rib-a 7s ease-in-out infinite;
                    }
                    .years2-pill .rib-b {
                        transform: rotate(-9deg);
                        animation: years2-rib-b 7s ease-in-out infinite;
                    }
                    .years2-pill:hover .rib-a {
                        animation: years2-rib-a-hover 0.8s ease-in-out;
                    }
                    .years2-pill:hover .rib-b {
                        animation: years2-rib-b-hover 0.8s ease-in-out;
                    }

                    @keyframes years2-shine {
                        0% { left: -100%; }
                        100% { left: 100%; }
                    }
                    @keyframes years2-glint {
                        0%, 84% { left: -100%; }
                        100% { left: 100%; }
                    }
                    @keyframes years2-spin {
                        0%, 72% { transform: perspective(0.9em) rotateY(0deg); }
                        86%, 100% { transform: perspective(0.9em) rotateY(360deg); }
                    }
                    @keyframes years2-spin-hover {
                        from { transform: perspective(0.9em) rotateY(0deg); }
                        to { transform: perspective(0.9em) rotateY(360deg); }
                    }
                    @keyframes years2-leaf {
                        0%, 76%, 100% { fill: #bf9f57; }
                        84% { fill: #fff3cf; }
                        92% { fill: #bf9f57; }
                    }
                    @keyframes years2-leaf-hover {
                        0%, 100% { fill: #bf9f57; }
                        40% { fill: #fff3cf; }
                    }
                    @keyframes years2-rib-a {
                        0%, 72%, 100% { transform: rotate(9deg); }
                        80% { transform: rotate(16deg); }
                        88% { transform: rotate(5deg); }
                    }
                    @keyframes years2-rib-b {
                        0%, 72%, 100% { transform: rotate(-9deg); }
                        80% { transform: rotate(-16deg); }
                        88% { transform: rotate(-5deg); }
                    }
                    @keyframes years2-rib-a-hover {
                        0%, 100% { transform: rotate(9deg); }
                        35% { transform: rotate(17deg); }
                        70% { transform: rotate(4deg); }
                    }
                    @keyframes years2-rib-b-hover {
                        0%, 100% { transform: rotate(-9deg); }
                        35% { transform: rotate(-17deg); }
                        70% { transform: rotate(-4deg); }
                    }
                    @media (prefers-reduced-motion: reduce) {
                        .years2-pill, .years2-pill * { animation: none !important; transition: none !important; }
                    }
                `}
            </style>

            {/* Marco champán biselado */}
            <div
                className="flex h-full w-full p-[0.045em]"
                style={{
                    background: 'linear-gradient(135deg, #8a7a56 0%, #f4e9c8 50%, #8a7a56 100%)',
                    clipPath: plateClip,
                }}
            >
                {/* Placa oscura con filete grabado */}
                <div
                    className="relative flex h-full w-full items-center justify-center gap-[0.2em] overflow-hidden pl-[1.4em] pr-[0.5em]"
                    style={{
                        color: '#f1e6c6',
                        clipPath: plateClip,
                        background:
                            'repeating-linear-gradient(135deg, rgba(255,235,190,0.035) 0 1px, transparent 1px 4px), linear-gradient(100deg, #15110b 0%, #241c10 55%, #100c07 100%)',
                        boxShadow: 'inset 0 0 0 0.022em rgba(241, 230, 198, 0.4)',
                    }}
                >
                    <div
                        className="shine-overlay pointer-events-none absolute top-0 z-0 h-full w-1/2"
                        style={shineStyle}
                    />
                    <span
                        className="relative z-10 h-[0.085em] w-[0.085em] shrink-0 rotate-45"
                        style={{ background: '#d9bd78' }}
                    />
                    <span
                        className="relative z-10 text-[0.4em] font-extrabold uppercase leading-none tracking-widest"
                        style={{ textShadow: '0 1px 2px rgba(0, 0, 0, 0.7)' }}
                    >
                        Years
                    </span>
                    <span
                        className="relative z-10 h-[0.085em] w-[0.085em] shrink-0 rotate-45"
                        style={{ background: '#d9bd78' }}
                    />
                </div>
            </div>

            {/* Medalla de oro: cintas, laurel y sello */}
            <div className="years2-seal absolute -left-[0.22em] top-1/2 z-20 -mt-[0.54em] grid h-[1.08em] w-[1.08em] place-items-center">
                {/* Cintas colgando */}
                <div className="pointer-events-none absolute left-1/2 top-[58%]">
                    <span
                        className="rib-a absolute left-[-0.27em] top-0 h-[0.66em] w-[0.26em]"
                        style={{ ...ribbonStyle, transformOrigin: '50% 0' }}
                    />
                    <span
                        className="rib-b absolute left-[0.01em] top-0 h-[0.66em] w-[0.26em]"
                        style={{ ...ribbonStyle, transformOrigin: '50% 0' }}
                    />
                </div>

                {/* Corona de laurel */}
                <svg
                    className="pointer-events-none absolute -inset-[0.17em] h-[calc(100%+0.34em)] w-[calc(100%+0.34em)] overflow-visible"
                    viewBox="-16 -16 132 132"
                    style={{ filter: 'drop-shadow(0 0.02em 0.04em rgba(0, 0, 0, 0.5))' }}
                >
                    {branches.map((b, i) => (
                        <g key={i}>
                            <path d={b.d} fill="none" stroke="#bf9f57" strokeWidth="1.4" opacity=".8" />
                            {b.leaves.map((l) => (
                                <ellipse
                                    key={l.k}
                                    className="years2-leaf"
                                    style={{ '--i': l.k }}
                                    cx={l.cx}
                                    cy={l.cy}
                                    rx="8.5"
                                    ry="3.6"
                                    transform={`rotate(${l.rot} ${l.cx} ${l.cy})`}
                                />
                            ))}
                        </g>
                    ))}
                </svg>

                {/* Sello dorado + número */}
                <div className="absolute inset-0 grid place-items-center">
                    <svg
                        className="absolute inset-0 h-full w-full overflow-visible"
                        viewBox="0 0 100 100"
                        style={{ filter: 'drop-shadow(0 0.03em 0.05em rgba(0, 0, 0, 0.55))' }}
                    >
                        <defs>
                            <linearGradient id="years2-seal-grad" x1="0" y1="0" x2="1" y2="1">
                                <stop offset="0" stopColor="#fff1c9" />
                                <stop offset="0.5" stopColor="#d4b366" />
                                <stop offset="1" stopColor="#8a6d2f" />
                            </linearGradient>
                        </defs>
                        <polygon points={rosettePoints} fill="url(#years2-seal-grad)" />
                        <circle cx="50" cy="50" r="35" fill="#17120a" />
                        <circle cx="50" cy="50" r="35" fill="none" stroke="#f1e2b0" strokeWidth="1.6" opacity=".8" />
                        <circle
                            cx="50"
                            cy="50"
                            r="40"
                            fill="none"
                            stroke="#1b222b"
                            strokeWidth="1"
                            opacity=".35"
                            strokeDasharray="2 3"
                        />
                        <circle cx="50" cy="50" r="30" fill="none" stroke="#d4b366" strokeWidth="1" opacity=".5" />
                    </svg>
                    <span
                        className="years2-num relative text-[0.52em] font-extrabold leading-none"
                        style={{ color: '#f4e6b8' }}
                    >
                        2
                    </span>
                </div>
            </div>
        </div>
    );
};

export default TwoYearsBadge;
