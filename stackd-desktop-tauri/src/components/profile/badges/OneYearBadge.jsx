const OneYearBadge = ({ className = '' }) => {
    return (
        <div
            className={`year-pill group relative inline-flex h-[0.8em] w-fit cursor-pointer items-center justify-center gap-[0.2em] overflow-hidden rounded-full border border-selection-border pl-[0.06em] pr-[0.4em] shadow-sm transition-shadow duration-300 ${className}`}
            title="Stackd · 1 año"
            style={{ color: '#11161c' }}
        >
            <style>
                {`
                    .year-pill:hover {
                        box-shadow: 0 0 10px rgba(217, 223, 230, 0.35);
                    }
                    .year-pill .year-ring { animation: year-rot 20s linear infinite; }
                    .year-pill:hover .year-ring { animation-duration: 2.2s; }
                    .year-pill .year-medal {
                        transition: transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
                    }
                    .year-pill:hover .year-medal {
                        transform: scale(1.1) rotate(-12deg);
                    }
                    @keyframes year-rot { to { transform: rotate(360deg); } }
                    @media (prefers-reduced-motion: reduce) {
                        .year-pill * { animation: none !important; transition: none !important; }
                    }
                `}
            </style>

            <div
                className="absolute inset-0"
                style={{ background: 'linear-gradient(100deg, #d9dfe6, #9aa5b3)' }}
            />

            <span
                className="year-medal relative z-10 grid h-[0.66em] w-[0.66em] shrink-0 place-items-center rounded-full"
                style={{ background: '#1b222b', color: '#e3e8ee' }}
            >
                <svg className="year-ring absolute inset-0 h-full w-full" viewBox="0 0 32 32" fill="none">
                    <circle
                        cx="16"
                        cy="16"
                        r="13"
                        stroke="currentColor"
                        strokeWidth="1.4"
                        strokeDasharray="3 3.3"
                        opacity=".7"
                    />
                </svg>
                <span className="text-[0.34em] font-extrabold leading-none">1</span>
            </span>
            <span className="relative z-10 text-[0.4em] font-extrabold uppercase leading-none tracking-widest">
                Year
            </span>
        </div>
    );
};

export default OneYearBadge;