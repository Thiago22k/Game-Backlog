import { Heart } from 'lucide-react';

const shineStyle = {
    background:
        'linear-gradient(to right, rgba(255, 255, 255, 0) 0%, rgba(255, 255, 255, 0.35) 50%, rgba(255, 255, 255, 0) 100%)',
    transform: 'skewX(-25deg)',
    left: '-100%',
};

const sleeveClip =
    'polygon(0.18em 0, 100% 0, 100% calc(100% - 0.18em), calc(100% - 0.18em) 100%, 0 100%, 0 0.18em)';

const SupporterBadge = ({ className = '' }) => {
    return (
        <div
            className={`supporter-pill group relative mt-[0.08em] inline-flex h-[0.8em] w-fit cursor-pointer items-center justify-center ${className}`}
            title="Stackd Supporter · Gracias por apoyar el proyecto"
        >
            <style>
                {`
                    /* Funda / respaldo metálico violeta-oro con líneas de patrón */
                    .supporter-pill .foil-backing {
                        background:
                            repeating-linear-gradient(45deg, rgba(255, 255, 255, 0.22) 0 1px, transparent 1px 4px),
                            linear-gradient(95deg, var(--action-primary, #8b7cf6) 0%, var(--selection-accent, #ffde59) 100%);
                        transition: transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
                        animation: supporter-foil-idle 6.5s ease-in-out infinite;
                    }
                    .supporter-pill:hover .foil-backing {
                        animation: none;
                        transform: translate(0.09em, -0.11em);
                    }

                    /* Tarjeta VIP frontal */
                    .supporter-pill .vip-card-frame {
                        transition: transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
                    }
                    .supporter-pill:hover .vip-card-frame {
                        transform: translate(-0.04em, 0.04em);
                    }

                    /* Destello diagonal interno */
                    .supporter-pill .shine-overlay {
                        animation: supporter-glint 6.5s ease-in-out infinite;
                    }
                    .supporter-pill:hover .shine-overlay {
                        animation: supporter-shine 0.75s ease-in-out forwards;
                    }

                    /* Latido del corazón */
                    .supporter-pill .supporter-heart {
                        animation: supporter-heartbeat 6.5s ease-in-out infinite;
                        transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
                    }
                    .supporter-pill:hover .supporter-heart {
                        animation: none;
                        transform: scale(1.22);
                    }

                    @keyframes supporter-foil-idle {
                        0%, 62%, 100% { transform: translate(0, 0); }
                        76% { transform: translate(0.05em, -0.06em); }
                        88% { transform: translate(0.01em, -0.01em); }
                    }
                    @keyframes supporter-shine {
                        0% { left: -100%; }
                        100% { left: 100%; }
                    }
                    @keyframes supporter-glint {
                        0%, 82% { left: -100%; }
                        100% { left: 100%; }
                    }
                    @keyframes supporter-heartbeat {
                        0%, 76%, 100% { transform: scale(1); }
                        81% { transform: scale(1.22); }
                        85% { transform: scale(0.96); }
                        90% { transform: scale(1.14); }
                    }
                    @media (prefers-reduced-motion: reduce) {
                        .supporter-pill, .supporter-pill * { animation: none !important; transition: none !important; }
                    }
                `}
            </style>

            {/* Funda / respaldo metálico violeta-oro */}
            <div
                className="foil-backing pointer-events-none absolute inset-0 z-[1]"
                style={{ clipPath: sleeveClip }}
            />

            {/* Tarjeta VIP frontal */}
            <div
                className="vip-card-frame relative z-[3] flex h-full w-full items-center justify-center p-[0.055em]"
                style={{
                    background: 'linear-gradient(95deg, #a594ff 0%, var(--selection-accent, #ffde59) 100%)',
                    clipPath: sleeveClip,
                }}
            >
                {/* Núcleo interno carbón */}
                <div
                    className="relative flex h-full w-full items-center justify-center gap-[0.25em] overflow-hidden px-[0.45em]"
                    style={{
                        background:
                            'radial-gradient(120% 100% at 0% 50%, rgba(139, 124, 246, 0.2) 0%, transparent 55%), radial-gradient(120% 100% at 100% 50%, rgba(255, 222, 89, 0.2) 0%, transparent 55%), #161417',
                        clipPath: sleeveClip,
                    }}
                >
                    <div
                        className="shine-overlay pointer-events-none absolute top-0 z-0 h-full w-1/2"
                        style={shineStyle}
                    />

                    <Heart
                        className="supporter-heart relative z-10 h-[0.42em] w-[0.42em] shrink-0 fill-current"
                        style={{ color: 'var(--action-primary, #8b7cf6)' }}
                        strokeWidth={2.2}
                    />
                    <span
                        className="relative z-10 bg-clip-text text-[0.4em] font-extrabold uppercase leading-none tracking-widest text-transparent"
                        style={{
                            backgroundImage:
                                'linear-gradient(90deg, #b8adff 0%, var(--selection-accent, #ffde59) 100%)',
                        }}
                    >
                        Supporter
                    </span>
                </div>
            </div>
        </div>
    );
};

export default SupporterBadge;