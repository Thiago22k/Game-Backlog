// Sello festoneado de 24 puntas (viewBox 100x100)
const rosettePoints = Array.from({ length: 48 }, (_, i) => {
    const a = (Math.PI * i) / 24 - Math.PI / 2;
    const r = i % 2 ? 44 : 50;
    return `${(50 + r * Math.cos(a)).toFixed(1)},${(50 + r * Math.sin(a)).toFixed(1)}`;
}).join(' ');

// Placa con las dos esquinas derechas cortadas
const plateClip =
    'polygon(0 0, calc(100% - 0.16em) 0, 100% 0.16em, 100% calc(100% - 0.16em), calc(100% - 0.16em) 100%, 0 100%)';

const shineStyle = {
    background:
        'linear-gradient(to right, rgba(255, 255, 255, 0) 0%, rgba(255, 255, 255, 0.28) 50%, rgba(255, 255, 255, 0) 100%)',
    transform: 'skewX(-25deg)',
    left: '-100%',
};

const OneYearBadge = ({ className = '' }) => {
    return (
        <div
            className={`year-pill group relative ml-[0.24em] inline-flex h-[0.8em] w-fit cursor-pointer items-center transition-transform duration-200 hover:-translate-y-[0.04em] ${className}`}
            title="Stackd · 1 año"
        >
            <style>
                {`
                    /* Destello de la placa */
                    .year-pill .shine-overlay {
                        animation: year-glint 7s ease-in-out infinite;
                    }
                    .year-pill:hover .shine-overlay {
                        animation: year-shine 0.75s ease-in-out forwards;
                    }

                    /* Sello */
                    .year-pill .year-seal {
                        transition: transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
                    }
                    .year-pill:hover .year-seal {
                        transform: scale(1.08) rotate(-8deg);
                    }

                    /* "1" con giro de calendario */
                    .year-pill .year-num {
                        animation: year-flip 7s ease-in-out infinite;
                    }
                    .year-pill:hover .year-num {
                        animation: year-flip-once 0.6s ease-in-out;
                    }

                    /* Órbita: una vuelta = un año (esporádica; continua en hover) */
                    .year-pill .year-orbit {
                        animation: year-orbit 7s cubic-bezier(0.45, 0, 0.25, 1) infinite;
                    }
                    .year-pill .year-orbit::before {
                        content: '';
                        position: absolute;
                        inset: 0;
                        border-radius: 50%;
                        background: conic-gradient(rgba(227, 232, 238, 0) 0 250deg, rgba(227, 232, 238, 0.55) 360deg);
                        -webkit-mask: radial-gradient(farthest-side, transparent calc(100% - 0.03em), #000 calc(100% - 0.03em));
                        mask: radial-gradient(farthest-side, transparent calc(100% - 0.03em), #000 calc(100% - 0.03em));
                    }
                    .year-pill:hover .year-orbit {
                        animation: year-orbit-hover 1.6s linear infinite;
                    }

                    @keyframes year-shine {
                        0% { left: -100%; }
                        100% { left: 100%; }
                    }
                    @keyframes year-glint {
                        0%, 84% { left: -100%; }
                        100% { left: 100%; }
                    }
                    @keyframes year-flip {
                        0%, 74%, 90%, 100% { transform: perspective(0.9em) rotateX(0deg); }
                        80% { transform: perspective(0.9em) rotateX(90deg); }
                        81% { transform: perspective(0.9em) rotateX(-90deg); }
                    }
                    @keyframes year-flip-once {
                        0% { transform: perspective(0.9em) rotateX(0deg); }
                        45% { transform: perspective(0.9em) rotateX(90deg); }
                        55% { transform: perspective(0.9em) rotateX(-90deg); }
                        100% { transform: perspective(0.9em) rotateX(0deg); }
                    }
                    @keyframes year-orbit {
                        0%, 66% { transform: rotate(0deg); opacity: 0; }
                        70% { opacity: 1; }
                        96% { transform: rotate(360deg); opacity: 1; }
                        100% { transform: rotate(360deg); opacity: 0; }
                    }
                    @keyframes year-orbit-hover {
                        from { transform: rotate(0deg); opacity: 1; }
                        to { transform: rotate(360deg); opacity: 1; }
                    }
                    @media (prefers-reduced-motion: reduce) {
                        .year-pill, .year-pill * { animation: none !important; transition: none !important; }
                    }
                `}
            </style>

            {/* Marco plateado biselado */}
            <div
                className="flex h-full w-full p-[0.045em]"
                style={{
                    background: 'linear-gradient(135deg, #7d8896 0%, #e3e8ee 50%, #7d8896 100%)',
                    clipPath: plateClip,
                }}
            >
                {/* Placa oscura con textura */}
                <div
                    className="relative flex h-full w-full items-center justify-center overflow-hidden pl-[1.05em] pr-[0.5em]"
                    style={{
                        color: '#dfe5ec',
                        clipPath: plateClip,
                        background:
                            'repeating-linear-gradient(135deg, rgba(255,255,255,0.03) 0 1px, transparent 1px 4px), linear-gradient(100deg, #11161c 0%, #1d2530 55%, #0e1318 100%)',
                    }}
                >
                    <div
                        className="shine-overlay pointer-events-none absolute top-0 z-0 h-full w-1/2"
                        style={shineStyle}
                    />
                    <span
                        className="relative z-10 text-[0.4em] font-extrabold uppercase leading-none tracking-widest"
                        style={{ textShadow: '0 1px 2px rgba(0, 0, 0, 0.7)' }}
                    >
                        Year
                    </span>
                </div>
            </div>

            {/* Sello de aniversario que sobresale */}
            <div className="year-seal absolute -left-[0.16em] top-1/2 z-20 -mt-[0.51em] grid h-[1.02em] w-[1.02em] place-items-center">
                {/* Órbita */}
                <div className="year-orbit pointer-events-none absolute -inset-[0.13em] rounded-full opacity-0">
                    <span
                        className="absolute -top-[0.035em] left-1/2 -ml-[0.05em] h-[0.1em] w-[0.1em] rounded-full"
                        style={{
                            background: '#f4f7fa',
                            boxShadow: '0 0 0.1em rgba(227, 232, 238, 0.7)',
                        }}
                    />
                </div>

                <svg
                    className="absolute inset-0 h-full w-full overflow-visible"
                    viewBox="0 0 100 100"
                    style={{ filter: 'drop-shadow(0 0.03em 0.05em rgba(0, 0, 0, 0.55))' }}
                >
                    <defs>
                        <linearGradient id="year-seal-grad" x1="0" y1="0" x2="1" y2="1">
                            <stop offset="0" stopColor="#f4f7fa" />
                            <stop offset="0.5" stopColor="#aeb8c5" />
                            <stop offset="1" stopColor="#7d8896" />
                        </linearGradient>
                    </defs>
                    <polygon points={rosettePoints} fill="url(#year-seal-grad)" />
                    <circle cx="50" cy="50" r="35" fill="#141a21" />
                    <circle cx="50" cy="50" r="35" fill="none" stroke="#cfd6df" strokeWidth="1.6" opacity=".75" />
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
                </svg>

                <span
                    className="year-num relative text-[0.5em] font-extrabold leading-none"
                    style={{ color: '#e3e8ee' }}
                >
                    1
                </span>
            </div>
        </div>
    );
};

export default OneYearBadge;
