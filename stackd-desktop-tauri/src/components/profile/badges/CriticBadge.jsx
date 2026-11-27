const CriticBadge = ({ className = '' }) => {
    return (
        <div
            className={`critic-pill group relative mb-[0.12em] inline-flex h-[0.8em] w-fit cursor-pointer items-center justify-center gap-[0.25em] px-[0.42em] transition-transform duration-300 hover:-translate-y-[0.06em] ${className}`}
            title="Stackd Critic"
            style={{ color: '#26130a' }}
        >
            <style>
                {`
                    .critic-pill .critic-text {
                        background: linear-gradient(currentColor, currentColor) left bottom / 0 0.12em no-repeat;
                        transition: background-size 0.45s cubic-bezier(0.22, 1, 0.36, 1);
                        padding-bottom: 0.05em;
                    }
                    .critic-pill:hover .critic-text { background-size: 100% 0.12em; }
                    .critic-pill .critic-text::after {
                        content: '';
                        display: inline-block;
                        width: 0.12em;
                        height: 0.95em;
                        margin-left: 0.38em;
                        background: currentColor;
                        vertical-align: -0.12em;
                        animation: critic-blink 1.2s steps(1) infinite;
                    }
                    .critic-pill .critic-quotes {
                        transition: transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
                    }
                    .critic-pill:hover .critic-quotes {
                        transform: scale(1.16) rotate(-6deg);
                    }
                    @keyframes critic-blink { 50% { opacity: 0; } }
                    @media (prefers-reduced-motion: reduce) {
                        .critic-pill, .critic-pill * { animation: none !important; transition: none !important; }
                    }
                `}
            </style>

            {/* Cola del globo */}
            <span
                className="absolute -bottom-[0.1em] left-[0.28em] h-[0.2em] w-[0.24em]"
                style={{ background: '#bd8664', clipPath: 'polygon(15% 0, 100% 0, 0 100%)' }}
            />

            <div
                className="absolute inset-0 rounded-md border border-selection-border shadow-sm"
                style={{ background: 'linear-gradient(100deg, #dba488, #b07455)' }}
            />

            <svg
                className="critic-quotes relative z-10 h-[0.42em] w-[0.42em] shrink-0"
                viewBox="0 0 24 24"
                fill="currentColor"
            >
                <path d="M4 18v-6c0-4 2-6.5 6-7v3c-2 .5-3 1.5-3 4h3v6zm10 0v-6c0-4 2-6.5 6-7v3c-2 .5-3 1.5-3 4h3v6z" />
            </svg>
            <span className="critic-text relative z-10 text-[0.4em] font-extrabold italic uppercase leading-none tracking-widest">
                Critic
            </span>
        </div>
    );
};

export default CriticBadge;