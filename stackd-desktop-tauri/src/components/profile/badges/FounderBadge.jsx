import { Crown } from 'lucide-react';

const shineStyle = {
    background:
        'linear-gradient(to right, rgba(255, 255, 255, 0) 0%, rgba(255, 255, 255, 0.45) 50%, rgba(255, 255, 255, 0) 100%)',
    transform: 'skewX(-25deg)',
    left: '-100%',
};

const FounderBadge = ({ className = '' }) => {
    return (
        <div
            className={`founder-pill group relative inline-flex h-[0.8em] w-fit cursor-pointer items-center justify-center gap-[0.25em] overflow-hidden px-[0.45em] shadow-sm transition-transform duration-200 hover:-translate-y-[0.04em] ${className}`}
            title="Stackd Founder"
            style={{
                color: '#1d1608',
                background:
                    'repeating-linear-gradient(90deg, rgba(255,255,255,.08) 0 1px, transparent 1px 3px), linear-gradient(100deg, #e8cd84, #b08d44 50%, #dcbf70)',
                clipPath:
                    'polygon(0.2em 0, calc(100% - 0.2em) 0, 100% 50%, calc(100% - 0.2em) 100%, 0.2em 100%, 0 50%)',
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
                className="shine-overlay pointer-events-none absolute top-0 z-0 h-full w-1/2"
                style={shineStyle}
            />

            <Crown
                className="founder-crown relative z-10 h-[0.45em] w-[0.45em] shrink-0"
                strokeWidth={2.2}
            />
            <span
                className="relative z-10 text-[0.4em] font-extrabold uppercase leading-none tracking-widest"
                style={{ textShadow: '0 1px 0 rgba(255,255,255,.4)' }}
            >
                Founder
            </span>
        </div>
    );
};

export default FounderBadge;