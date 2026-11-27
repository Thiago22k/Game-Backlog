import { Heart } from 'lucide-react';

const shineStyle = {
    background:
        'linear-gradient(to right, rgba(255, 255, 255, 0) 0%, rgba(255, 255, 255, 0.35) 50%, rgba(255, 255, 255, 0) 100%)',
    transform: 'skewX(-25deg)',
    left: '-100%',
};

const SupporterBadge = ({ className = '' }) => {
    return (
        <div
            className={`supporter-pill group relative inline-flex h-[0.8em] w-fit cursor-pointer items-center justify-center overflow-hidden rounded-md p-[0.065em] shadow-sm transition-all duration-300 hover:-translate-y-[0.04em] ${className}`}
            title="Stackd Supporter · Gracias por apoyar el proyecto"
            style={{
                background:
                    'linear-gradient(95deg, var(--action-primary, #8b7cf6) 0%, var(--selection-accent, #ffde59) 100%)',
            }}
        >
            <style>
                {`
                    .supporter-pill:hover {
                        box-shadow:
                            -4px 0 12px -2px rgba(139, 124, 246, 0.45),
                            4px 0 12px -2px rgba(255, 222, 89, 0.45);
                    }
                    .supporter-pill .shine-overlay {
                        animation: supporter-glint 6.5s ease-in-out infinite;
                    }
                    .supporter-pill:hover .shine-overlay {
                        animation: supporter-shine 0.75s ease-in-out forwards;
                    }
                    .supporter-pill .supporter-heart {
                        animation: supporter-heartbeat 6.5s ease-in-out infinite;
                        transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
                    }
                    .supporter-pill:hover .supporter-heart {
                        animation: none;
                        transform: scale(1.22);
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

            {/* Núcleo interno carbón */}
            <div
                className="relative flex h-full w-full items-center justify-center gap-[0.25em] overflow-hidden rounded-[calc(0.375rem-0.065em)] px-[0.42em]"
                style={{
                    background:
                        'radial-gradient(120% 100% at 0% 50%, rgba(139, 124, 246, 0.16) 0%, transparent 55%), radial-gradient(120% 100% at 100% 50%, rgba(255, 222, 89, 0.16) 0%, transparent 55%), #161417',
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
    );
};

export default SupporterBadge;