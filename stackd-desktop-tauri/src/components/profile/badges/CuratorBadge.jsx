const CuratorBadge = ({ className = '' }) => {
    return (
        <div
            className={`curator-pill group relative mt-[0.2em] inline-flex h-[0.8em] w-fit cursor-pointer items-center justify-center gap-[0.25em] px-[0.4em] ${className}`}
            title="Stackd Curator"
            style={{ color: '#15122a' }}
        >
            <style>
                {`
                    .curator-pill .sheet-a,
                    .curator-pill .sheet-b,
                    .curator-pill .front-card {
                        transition: transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
                    }
                    .curator-pill .sheet-a {
                        transform: translateY(-0.1em) scale(0.93, 1);
                        animation: curator-idle-a 6.5s ease-in-out infinite;
                    }
                    .curator-pill .sheet-b {
                        transform: translateY(-0.2em) scale(0.86, 1);
                        animation: curator-idle-b 6.5s ease-in-out infinite;
                    }
                    .curator-pill:hover .sheet-a {
                        animation: none;
                        transform: translateY(-0.16em) rotate(-5deg) scale(0.95, 1);
                    }
                    .curator-pill:hover .sheet-b {
                        animation: none;
                        transform: translateY(-0.26em) rotate(5deg) scale(0.9, 1);
                    }
                    .curator-pill:hover .front-card {
                        transform: translateY(0.03em);
                    }
                    .curator-pill .layer-top {
                        transition: transform 0.3s ease;
                    }
                    .curator-pill:hover .layer-top {
                        transform: translateY(-2px);
                    }
                    @keyframes curator-idle-a {
                        0%, 60%, 100% { transform: translateY(-0.1em) scale(0.93, 1); }
                        76% { transform: translateY(-0.135em) rotate(-1.5deg) scale(0.94, 1); }
                        88% { transform: translateY(-0.095em) rotate(1deg) scale(0.93, 1); }
                    }
                    @keyframes curator-idle-b {
                        0%, 60%, 100% { transform: translateY(-0.2em) scale(0.86, 1); }
                        76% { transform: translateY(-0.25em) rotate(2deg) scale(0.88, 1); }
                        88% { transform: translateY(-0.19em) rotate(-1.5deg) scale(0.86, 1); }
                    }
                    @media (prefers-reduced-motion: reduce) {
                        .curator-pill * { animation: none !important; transition: none !important; }
                    }
                `}
            </style>

            {/* Hojas detrás */}
            <div className="sheet-b absolute inset-0 rounded-md" style={{ background: '#463f75' }} />
            <div className="sheet-a absolute inset-0 rounded-md" style={{ background: '#5d5694' }} />

            {/* Cara frontal */}
            <div
                className="front-card absolute inset-0 rounded-md border border-selection-border shadow-sm"
                style={{ background: 'linear-gradient(100deg, #a9a1dd, #7b71b9)' }}
            />

            <svg
                className="relative z-10 h-[0.45em] w-[0.45em] shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinejoin="round"
                strokeLinecap="round"
            >
                <path className="layer-top" d="M12 3l9 5-9 5-9-5z" />
                <path d="M3 13l9 5 9-5" />
            </svg>
            <span className="relative z-10 text-[0.4em] font-extrabold uppercase leading-none tracking-widest">
                Curator
            </span>
        </div>
    );
};

export default CuratorBadge;