import SteamIcon from '../../../assets/steam-icon.svg?react';

// Recorte diagonal opuesto: esquina superior derecha e inferior izquierda
const tagClip =
    'polygon(0 0, calc(100% - 0.18em) 0, 100% 0.18em, 100% 100%, 0.18em 100%, 0 calc(100% - 0.18em))';

const SteamLinkedBadge = ({ className = '' }) => {
    return (
        <div
            className={`steam-pill group relative inline-flex h-[0.8em] w-fit cursor-pointer items-center justify-center overflow-hidden p-[0.045em] transition-transform duration-300 hover:-translate-y-[0.04em] ${className}`}
            title="Steam Linked · Library synced"
            style={{
                background: 'rgba(102, 192, 244, 0.32)',
                clipPath: tagClip,
            }}
        >
            <style>
                {`
                    .steam-pill:hover {
                        filter: drop-shadow(0 0 6px rgba(102, 192, 244, 0.45));
                    }
                    .steam-pill .border-pulse {
                        background: conic-gradient(
                            from 0deg,
                            transparent 0deg,
                            transparent 250deg,
                            rgba(102, 192, 244, 0.35) 295deg,
                            #93d5ff 335deg,
                            #ffffff 350deg,
                            transparent 360deg
                        );
                        animation: steam-border-idle 5.5s linear infinite;
                    }
                    .steam-pill:hover .border-pulse {
                        background: conic-gradient(
                            from 0deg,
                            transparent 0deg,
                            transparent 210deg,
                            rgba(102, 192, 244, 0.5) 270deg,
                            #7dd3fc 325deg,
                            #ffffff 348deg,
                            transparent 360deg
                        );
                        animation: steam-border-spin 1.8s linear infinite;
                    }
                    .steam-pill .steam-led {
                        background: #34d399;
                        box-shadow: 0 0 5px #34d399;
                        animation: steam-led-pulse 2.6s ease-in-out infinite;
                    }
                    .steam-pill:hover .steam-led {
                        animation-duration: 0.9s;
                    }
                    .steam-pill .steam-logo {
                        transition: transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
                    }
                    .steam-pill:hover .steam-logo {
                        transform: rotate(-12deg) scale(1.12);
                    }
                    @keyframes steam-border-idle {
                        0%, 62% { transform: translate(-50%, -50%) rotate(0deg); opacity: 0; }
                        68% { opacity: 1; }
                        94% { opacity: 1; }
                        100% { transform: translate(-50%, -50%) rotate(360deg); opacity: 0; }
                    }
                    @keyframes steam-border-spin {
                        from { transform: translate(-50%, -50%) rotate(0deg); opacity: 1; }
                        to { transform: translate(-50%, -50%) rotate(360deg); opacity: 1; }
                    }
                    @keyframes steam-led-pulse {
                        0%, 100% { opacity: 1; transform: scale(1); }
                        50% { opacity: 0.45; transform: scale(0.82); }
                    }
                    @media (prefers-reduced-motion: reduce) {
                        .steam-pill, .steam-pill * { animation: none !important; transition: none !important; }
                    }
                `}
            </style>

            {/* Pulso luminoso que recorre todo el perímetro recortado */}
            <div
                className="border-pulse pointer-events-none absolute left-1/2 top-1/2 z-0 aspect-square w-[320%]"
                style={{ transform: 'translate(-50%, -50%)' }}
            />

            {/* Núcleo interno con textura de líneas horizontales */}
            <div
                className="relative z-10 flex h-full w-full items-center justify-center gap-[0.26em] overflow-hidden px-[0.42em]"
                style={{
                    color: '#e2edf7',
                    clipPath: tagClip,
                    background:
                        'repeating-linear-gradient(0deg, rgba(255,255,255,0.035) 0 1px, transparent 1px 3px), linear-gradient(100deg, #1b2838 0%, #24364a 55%, #171a21 100%)',
                }}
            >
                {/* 1. LED verde a la izquierda */}
                <span className="steam-led relative z-10 h-[0.17em] w-[0.17em] shrink-0 rounded-full" />

                {/* 2. Logo Steam en azul cian */}
                <SteamIcon
                    className="steam-logo relative z-10 h-[0.44em] w-[0.44em] shrink-0 fill-current"
                    style={{ color: '#66c0f4' }}
                />

                {/* 3. Texto STEAM LINKED */}
                <span
                    className="relative z-10 text-[0.4em] font-extrabold uppercase leading-none tracking-widest"
                    style={{ textShadow: '0 1px 2px rgba(0, 0, 0, 0.65)' }}
                >
                    Steam Linked
                </span>
            </div>
        </div>
    );
};

export default SteamLinkedBadge;