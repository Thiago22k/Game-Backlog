// ── Geometría del reactor (viewBox 100x100), calculada una sola vez ──
const RAD = Math.PI / 180;
const pt = (r, deg) => [50 + r * Math.cos(deg * RAD), 50 + r * Math.sin(deg * RAD)];
const f = (n) => n.toFixed(1);

// Anillo de tres segmentos y nodos en los huecos (uno por año)
const NODE_ANGLES = [-90, 30, 150];
const ringSegments = NODE_ANGLES.map((a) => {
    const [x1, y1] = pt(42, a + 14);
    const [x2, y2] = pt(42, a + 106);
    return `M${f(x1)} ${f(y1)} A42 42 0 0 1 ${f(x2)} ${f(y2)}`;
});
const nodes = NODE_ANGLES.map((a) => {
    const [x, y] = pt(42, a);
    return { x, y };
});

// Arcos eléctricos en zigzag entre nodos
const JITTER = [0, 5, -6, 4, -5, 0];
const bolts = [
    [-90, 30],
    [30, 150],
    [150, 270],
].map(([s, e], i) => {
    const [ax, ay] = pt(40, s);
    const [bx, by] = pt(40, e);
    const dx = bx - ax;
    const dy = by - ay;
    const len = Math.hypot(dx, dy);
    const nx = -dy / len;
    const ny = dx / len;
    return Array.from({ length: 6 }, (_, k) => {
        const t = k / 5;
        const j = JITTER[(k + i) % 6];
        return `${f(ax + dx * t + nx * j)},${f(ay + dy * t + ny * j)}`;
    }).join(' ');
});

// Placa de chip: esquina superior derecha muy cortada, inferior derecha corta
const plateClip =
    'polygon(0 0, calc(100% - 0.3em) 0, 100% 0.3em, 100% calc(100% - 0.12em), calc(100% - 0.12em) 100%, 0 100%)';

const shineStyle = {
    background:
        'linear-gradient(to right, rgba(255, 255, 255, 0) 0%, rgba(140, 210, 255, 0.3) 50%, rgba(255, 255, 255, 0) 100%)',
    transform: 'skewX(-25deg)',
    left: '-100%',
};

const ThreeYearsBadge = ({ className = '' }) => {
    return (
        <div
            className={`years3-pill group relative my-[0.15em] ml-[0.35em] inline-flex h-[0.8em] w-fit cursor-pointer items-center transition-transform duration-200 hover:-translate-y-[0.04em] ${className}`}
            title="Stackd · 3 años"
        >
            <style>
                {`
                    /* Pines de chip arriba y abajo */
                    .years3-pill::before,
                    .years3-pill::after {
                        content: '';
                        position: absolute;
                        left: 1.25em;
                        right: 0.5em;
                        height: 0.055em;
                        background: repeating-linear-gradient(90deg, #7c8a9c 0 0.05em, transparent 0.05em 0.13em);
                        opacity: 0.8;
                        pointer-events: none;
                    }
                    .years3-pill::before { top: -0.05em; }
                    .years3-pill::after { bottom: -0.05em; }

                    /* Barrido de la placa */
                    .years3-pill .shine-overlay {
                        animation: years3-glint 7s ease-in-out infinite;
                    }
                    .years3-pill:hover .shine-overlay {
                        animation: years3-shine 0.6s ease-in-out forwards;
                    }

                    /* Trazas con pulsos de datos */
                    .years3-pill .years3-trace::after {
                        content: '';
                        position: absolute;
                        top: -1px;
                        left: -0.5em;
                        width: 0.5em;
                        height: 3px;
                        opacity: 0;
                        background: linear-gradient(90deg, transparent, #bfe6ff);
                        animation: years3-travel 7s ease-in-out infinite;
                    }
                    .years3-pill .years3-trace-b::after { animation-delay: 0.12s; }
                    .years3-pill:hover .years3-trace::after {
                        animation: years3-travel-hover 0.8s linear infinite;
                    }

                    /* LEDs: uno por año */
                    .years3-pill .years3-led {
                        background: #24527f;
                        animation: years3-led 7s ease-in-out infinite;
                        animation-delay: calc(var(--i) * 0.12s);
                    }
                    .years3-pill:hover .years3-led {
                        animation: years3-led-hover 0.9s ease-in-out;
                        animation-delay: calc(var(--i) * 0.1s);
                    }

                    /* Reactor */
                    .years3-pill .years3-seal {
                        transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
                    }
                    .years3-pill:hover .years3-seal {
                        transform: scale(1.07);
                    }
                    .years3-pill .years3-ring {
                        transform-origin: 50px 50px;
                        animation: years3-ring 7s cubic-bezier(0.6, 0, 0.3, 1) infinite;
                    }
                    .years3-pill:hover .years3-ring {
                        animation: years3-ring-hover 1.4s linear infinite;
                    }
                    .years3-pill .years3-bolt {
                        fill: none;
                        stroke: #d8f1ff;
                        stroke-width: 1.8;
                        stroke-linejoin: round;
                        stroke-linecap: round;
                        opacity: 0;
                        filter: drop-shadow(0 0 1.5px #4aa8ff);
                        animation: years3-bolt 7s steps(1) infinite;
                        animation-delay: calc(var(--i) * 0.09s);
                    }
                    .years3-pill:hover .years3-bolt {
                        animation: years3-bolt-hover 0.5s steps(1) infinite;
                        animation-delay: calc(var(--i) * 0.11s);
                    }
                    .years3-pill .years3-node {
                        fill: #5fb4ff;
                        animation: years3-node 7s steps(1) infinite;
                    }
                    .years3-pill:hover .years3-node {
                        animation: years3-node-hover 0.5s steps(1) infinite;
                    }
                    .years3-pill .years3-num {
                        animation: years3-glitch 7s steps(1) infinite;
                    }
                    .years3-pill:hover .years3-num {
                        animation: years3-glitch-hover 0.5s steps(1) infinite;
                    }

                    @keyframes years3-shine {
                        0% { left: -100%; }
                        100% { left: 100%; }
                    }
                    @keyframes years3-glint {
                        0%, 80% { left: -100%; }
                        100% { left: 100%; }
                    }
                    @keyframes years3-travel {
                        0%, 72% { left: -0.5em; opacity: 0; }
                        74% { opacity: 1; }
                        90% { left: 100%; opacity: 1; }
                        92%, 100% { left: 100%; opacity: 0; }
                    }
                    @keyframes years3-travel-hover {
                        0% { left: -0.5em; opacity: 1; }
                        100% { left: 100%; opacity: 1; }
                    }
                    @keyframes years3-led {
                        0%, 76%, 100% { background: #24527f; }
                        82%, 92% { background: #9fdcff; }
                    }
                    @keyframes years3-led-hover {
                        0%, 100% { background: #24527f; }
                        40%, 60% { background: #9fdcff; }
                    }
                    @keyframes years3-ring {
                        0%, 70% { transform: rotate(0deg); }
                        86%, 100% { transform: rotate(120deg); }
                    }
                    @keyframes years3-ring-hover {
                        to { transform: rotate(360deg); }
                    }
                    @keyframes years3-bolt {
                        0%, 77% { opacity: 0; }
                        78% { opacity: 1; }
                        79% { opacity: 0.15; }
                        80% { opacity: 1; }
                        82% { opacity: 0; }
                        84% { opacity: 0.9; }
                        85%, 100% { opacity: 0; }
                    }
                    @keyframes years3-bolt-hover {
                        0% { opacity: 1; }
                        25% { opacity: 0.15; }
                        50% { opacity: 1; }
                        75% { opacity: 0; }
                        100% { opacity: 1; }
                    }
                    @keyframes years3-node {
                        0%, 77%, 86%, 100% { fill: #5fb4ff; }
                        78%, 85% { fill: #ffffff; }
                    }
                    @keyframes years3-node-hover {
                        0%, 100% { fill: #ffffff; }
                        50% { fill: #5fb4ff; }
                    }
                    @keyframes years3-glitch {
                        0%, 76%, 86%, 100% { transform: none; }
                        77% { transform: translateX(-0.04em); }
                        79% { transform: translateX(0.04em); }
                        81% { transform: translateX(-0.02em); }
                        84% { transform: translateX(0.03em); }
                    }
                    @keyframes years3-glitch-hover {
                        0% { transform: translateX(-0.03em); }
                        25% { transform: translateX(0.03em); }
                        50% { transform: none; }
                        75% { transform: translateX(0.02em); }
                    }
                    @media (prefers-reduced-motion: reduce) {
                        .years3-pill, .years3-pill *, .years3-pill *::after { animation: none !important; transition: none !important; }
                    }
                `}
            </style>

            {/* Marco de acero */}
            <div
                className="flex h-full w-full p-[0.045em]"
                style={{
                    background:
                        'linear-gradient(135deg, #3f4a5a 0%, #cfd9e6 35%, #6b7b8f 50%, #cfd9e6 65%, #3f4a5a 100%)',
                    clipPath: plateClip,
                }}
            >
                {/* Placa de chip con rejilla de circuito */}
                <div
                    className="relative flex h-full w-full items-center justify-center gap-[0.16em] overflow-hidden pl-[1.55em] pr-[0.5em]"
                    style={{
                        color: '#dbe6f2',
                        clipPath: plateClip,
                        background:
                            'linear-gradient(90deg, rgba(74,168,255,0.07) 1px, transparent 1px) 0 0 / 0.3em 0.3em, linear-gradient(rgba(74,168,255,0.07) 1px, transparent 1px) 0 0 / 0.3em 0.3em, linear-gradient(100deg, #0a0f16 0%, #131b27 55%, #080c12 100%)',
                        boxShadow: 'inset 0 0 0 0.022em rgba(74, 168, 255, 0.45)',
                    }}
                >
                    <div
                        className="shine-overlay pointer-events-none absolute top-0 z-0 h-full w-[36%]"
                        style={shineStyle}
                    />

                    {/* Trazas */}
                    <i
                        className="years3-trace years3-trace-t absolute left-[1.2em] right-[0.35em] top-[0.08em] z-[1] block h-px"
                        style={{ background: 'rgba(74, 168, 255, 0.38)' }}
                    />
                    <i
                        className="years3-trace years3-trace-b absolute bottom-[0.08em] left-[1.2em] right-[0.35em] z-[1] block h-px"
                        style={{ background: 'rgba(74, 168, 255, 0.38)' }}
                    />

                    <span
                        className="relative z-10 text-[0.4em] font-extrabold uppercase leading-none tracking-[0.14em]"
                        style={{ textShadow: '0 1px 2px rgba(0, 0, 0, 0.7)' }}
                    >
                        Years
                    </span>

                    {/* Un LED por año */}
                    <span className="relative z-10 ml-[0.14em] flex gap-[0.08em]">
                        {[0, 1, 2].map((i) => (
                            <i
                                key={i}
                                className="years3-led block h-[0.08em] w-[0.08em]"
                                style={{ '--i': i }}
                            />
                        ))}
                    </span>
                </div>
            </div>

            {/* Reactor */}
            <div className="years3-seal absolute -left-[0.28em] top-1/2 z-20 -mt-[0.56em] grid h-[1.12em] w-[1.12em] place-items-center">
                <svg
                    className="absolute inset-0 h-full w-full overflow-visible"
                    viewBox="0 0 100 100"
                    style={{ filter: 'drop-shadow(0 0.03em 0.05em rgba(0, 0, 0, 0.6))' }}
                >
                    <defs>
                        <linearGradient id="years3-ring-grad" x1="0" y1="0" x2="1" y2="1">
                            <stop offset="0" stopColor="#e3edf7" />
                            <stop offset="0.5" stopColor="#7f90a6" />
                            <stop offset="1" stopColor="#3f4a5a" />
                        </linearGradient>
                    </defs>
                    <circle cx="50" cy="50" r="48" fill="#0b1018" stroke="#2c3a4d" strokeWidth="1.2" />
                    <circle cx="50" cy="50" r="35" fill="#070b11" stroke="#4aa8ff" strokeWidth="1.2" opacity=".7" />

                    <g className="years3-ring">
                        {ringSegments.map((d, i) => (
                            <path key={i} d={d} fill="none" stroke="url(#years3-ring-grad)" strokeWidth="7" />
                        ))}
                        {nodes.map((n, i) => (
                            <rect
                                key={i}
                                className="years3-node"
                                x={f(n.x - 3.6)}
                                y={f(n.y - 3.6)}
                                width="7.2"
                                height="7.2"
                                transform={`rotate(45 ${f(n.x)} ${f(n.y)})`}
                            />
                        ))}
                    </g>

                    {bolts.map((points, i) => (
                        <polyline key={i} className="years3-bolt" style={{ '--i': i }} points={points} />
                    ))}
                </svg>

                <span
                    className="years3-num relative text-[0.52em] font-extrabold leading-none"
                    style={{ color: '#d8f1ff', textShadow: '0 0 0.1em rgba(74, 168, 255, 0.8)' }}
                >
                    3
                </span>
            </div>
        </div>
    );
};

export default ThreeYearsBadge;
