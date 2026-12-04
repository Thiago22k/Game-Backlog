import { Crown } from 'lucide-react';

const shineStyle = {
    background:
        'linear-gradient(to right, rgba(255, 255, 255, 0) 0%, rgba(250, 215, 189, 0.38) 50%, rgba(255, 255, 255, 0) 100%)',
    transform: 'skewX(-25deg)',
    left: '-100%',
};

const founderClip =
    'polygon(0.2em 0, calc(100% - 0.2em) 0, 100% 50%, calc(100% - 0.2em) 100%, 0.2em 100%, 0 50%)';

const FounderBadge = ({ className = '' }) => {
    return (
        <div
            className={`founder-pill group relative inline-flex h-[0.8em] w-fit cursor-pointer items-center justify-center p-[0.045em] shadow-sm transition-transform duration-200 hover:-translate-y-[0.04em] ${className}`}
            title="Stackd Founder"
            style={{
                background: 'rgba(250, 215, 189, 0.48)',
                clipPath: founderClip,
            }}
        >
            <style>
                {`
                    .founder-pill .shine-overlay { animation: founder-glint 7s ease-in-out infinite; }
                    .founder-pill:hover .shine-overlay { animation: founder-shine 0.75s ease-in-out forwards; }
                    .founder-pill .founder-crown { transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1); transform-origin: 50% 100%; }
                    .founder-pill:hover .founder-crown { transform: translateY(-0.04em) rotate(-10deg) scale(1.15); }
                    @keyframes founder-shine { 0% { left: -100%; } 100% { left: 100%; } }
                    @keyframes founder-glint { 0%, 85% { left: -100%; } 100% { left: 100%; } }
                    @media (prefers-reduced-motion: reduce) {
                        .founder-pill, .founder-pill * { animation: none !important; transition: none !important; }
                    }
                `}
            </style>

            <div
                className="relative flex h-full w-full items-center justify-center gap-[0.25em] overflow-hidden px-[0.45em]"
                style={{
                    color: '#fad7bd',
                    clipPath: founderClip,
                    background:
                        'repeating-linear-gradient(90deg, rgba(255,255,255,0.04) 0 1px, transparent 1px 3px), linear-gradient(100deg, #3b0d16 0%, #6e192a 52%, #2e0911 100%)',
                }}
            >
                <div
                    className="shine-overlay pointer-events-none absolute top-0 z-0 h-full w-1/2"
                    style={shineStyle}
                />

                <Crown
                    className="founder-crown relative z-10 h-[0.45em] w-[0.45em] shrink-0"
                    strokeWidth={2.2}
                />
                <span
                    className="relative z-10 text-[0.4em] font-extrabold uppercase leading-none tracking-widest"
                    style={{ textShadow: '0 1px 2px rgba(0, 0, 0, 0.6)' }}
                >
                    Founder
                </span>
            </div>
        </div>
    );
};

export default FounderBadge;