const CriticT2Badge = ({ className = '' }) => {
    return (
        <div
            className={`critic-t2-pill group relative mb-[0.12em] mt-[0.1em] inline-flex h-[0.8em] w-fit cursor-pointer items-center justify-center gap-[0.25em] px-[0.44em] transition-transform duration-300 hover:-translate-y-[0.06em] ${className}`}
            title="Stackd Critic · Tier II"
            style={{ color: '#240f06' }}
        >
            <style>
                {`
                    .critic-t2-pill .back-bubble,
                    .critic-t2-pill .back-bubble-tail {
                        transition: transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
                        animation: critic-t2-idle-bubble 6.5s ease-in-out infinite;
                    }
                    .critic-t2-pill:hover .back-bubble,
                    .critic-t2-pill:hover .back-bubble-tail {
                        animation: none;
                        transform: translate(0.24em, -0.22em);
                    }
                    .critic-t2-pill .critic-text {
                        background: linear-gradient(currentColor, currentColor) left bottom / 0 0.12em no-repeat;
                        transition: background-size 0.45s cubic-bezier(0.22, 1, 0.36, 1);
                        padding-bottom: 0.05em;
                    }
                    .critic-t2-pill:hover .critic-text {
                        background-size: 100% 0.12em;
                    }
                    .critic-t2-pill .critic-text::after {
                        content: '';
                        display: inline-block;
                        width: 0.12em;
                        height: 0.95em;
                        margin-left: 0.38em;
                        background: currentColor;
                        vertical-align: -0.12em;
                        animation: critic-t2-blink 1.2s steps(1) infinite;
                    }
                    .critic-t2-pill .critic-quotes {
                        transition: transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
                    }
                    .critic-t2-pill:hover .critic-quotes {
                        transform: scale(1.16) rotate(-6deg);
                    }
                    @keyframes critic-t2-idle-bubble {
                        0%, 62%, 100% { transform: translate(0.14em, -0.14em); }
                        78% { transform: translate(0.19em, -0.18em); }
                    }
                    @keyframes critic-t2-blink {
                        50% { opacity: 0; }
                    }
                    @media (prefers-reduced-motion: reduce) {
                        .critic-t2-pill, .critic-t2-pill * { animation: none !important; transition: none !important; }
                    }
                `}
            </style>

            {/* Segundo globo trasero (Burnt Copper) con su propia cola */}
            <span
                className="back-bubble-tail pointer-events-none absolute -top-[0.16em] right-[0.28em] z-0 h-[0.18em] w-[0.22em]"
                style={{
                    background: '#8c4324',
                    clipPath: 'polygon(0 100%, 85% 100%, 100% 0)',
                    transform: 'translate(0.14em, -0.14em)',
                }}
            />
            <div
                className="back-bubble pointer-events-none absolute inset-0 z-0 rounded-md border border-[#f7be9e]/30"
                style={{
                    background: '#8c4324',
                    transform: 'translate(0.14em, -0.14em)',
                }}
            />

            {/* Cola del globo frontal */}
            <span
                className="absolute -bottom-[0.1em] left-[0.28em] z-[1] h-[0.2em] w-[0.24em]"
                style={{
                    background: '#c4683f',
                    clipPath: 'polygon(15% 0, 100% 0, 0 100%)',
                }}
            />

            {/* Globo frontal */}
            <div
                className="absolute inset-0 z-[2] rounded-md border border-[#ffd8c2]/40 shadow-sm"
                style={{
                    background: 'linear-gradient(100deg, #e69d73 0%, #b85c35 100%)',
                }}
            />

            <svg
                className="critic-quotes relative z-10 h-[0.42em] w-[0.42em] shrink-0"
                viewBox="0 0 24 24"
                fill="currentColor"
            >
                <path d="M4 18v-6c0-4 2-6.5 6-7v3c-2 .5-3 1.5-3 4h3v6zm10 0v-6c0-4 2-6.5 6-7v3c-2 .5-3 1.5-3 4h3v6z" />
            </svg>
            <span className="critic-text relative z-10 text-[0.4em] font-extrabold italic uppercase leading-none tracking-widest">
                Critic II
            </span>
        </div>
    );
};

export default CriticT2Badge;