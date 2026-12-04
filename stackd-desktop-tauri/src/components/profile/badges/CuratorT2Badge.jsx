const shineStyle = {
    background:
        'linear-gradient(to right, rgba(255, 255, 255, 0) 0%, rgba(255, 235, 247, 0.45) 50%, rgba(255, 255, 255, 0) 100%)',
    transform: 'skewX(-25deg)',
    left: '-100%',
};

const ribbonClip = 'polygon(0 0, 100% 0, calc(100% - 0.2em) 50%, 100% 100%, 0 100%)';

const CuratorT2Badge = ({ className = '' }) => {
    return (
        <div
            className={`curator-t2-pill group relative mr-[0.34em] mt-[0.3em] inline-flex h-[0.8em] w-fit cursor-pointer items-center justify-center transition-transform duration-200 hover:-translate-y-[0.04em] ${className}`}
            title="Stackd Curator · Tier II"
        >
            <style>
                {`
                    .curator-t2-pill .shine-overlay {
                        animation: cur-t2-glint 7s ease-in-out infinite;
                    }
                    .curator-t2-pill:hover .shine-overlay {
                        animation: cur-t2-shine 0.75s ease-in-out forwards;
                    }

                    /* Cintas traseras: quietas, se abren de forma esporádica y en hover */
                    .curator-t2-pill .back-a {
                        transform: translate(0.1em, -0.1em);
                        animation: cur-t2-a 6.5s ease-in-out infinite;
                    }
                    .curator-t2-pill .back-b {
                        transform: translate(0.2em, -0.2em);
                        animation: cur-t2-b 6.5s ease-in-out infinite;
                    }
                    .curator-t2-pill:hover .back-a {
                        animation: cur-t2-a-hover 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
                    }
                    .curator-t2-pill:hover .back-b {
                        animation: cur-t2-b-hover 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
                    }

                    /* Recuadro con + */
                    .curator-t2-pill .plus-box {
                        transform-box: fill-box;
                        transform-origin: center;
                        animation: cur-t2-box 5.8s ease-in-out infinite;
                    }
                    .curator-t2-pill:hover .plus-box {
                        animation: cur-t2-pop 0.45s cubic-bezier(0.34, 1.56, 0.64, 1);
                    }
                    .curator-t2-pill .plus-sign {
                        transform-origin: 12px 12px;
                        animation: cur-t2-plus 5.8s ease-in-out infinite;
                    }
                    .curator-t2-pill:hover .plus-sign {
                        animation: cur-t2-plus-hover 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
                    }

                    @keyframes cur-t2-shine {
                        0% { left: -100%; }
                        100% { left: 100%; }
                    }
                    @keyframes cur-t2-glint {
                        0%, 84% { left: -100%; }
                        100% { left: 100%; }
                    }
                    @keyframes cur-t2-a {
                        0%, 76%, 100% { transform: translate(0.1em, -0.1em); }
                        84%, 92% { transform: translate(0.2em, -0.18em); }
                    }
                    @keyframes cur-t2-b {
                        0%, 76%, 100% { transform: translate(0.2em, -0.2em); }
                        86%, 94% { transform: translate(0.36em, -0.3em); }
                    }
                    @keyframes cur-t2-a-hover {
                        to { transform: translate(0.2em, -0.18em); }
                    }
                    @keyframes cur-t2-b-hover {
                        to { transform: translate(0.36em, -0.3em); }
                    }
                    @keyframes cur-t2-box {
                        0%, 74%, 100% { transform: scale(1); }
                        82% { transform: scale(1.12); }
                        90% { transform: scale(1); }
                    }
                    @keyframes cur-t2-pop {
                        0% { transform: scale(1); }
                        50% { transform: scale(1.3); }
                        100% { transform: scale(1); }
                    }
                    @keyframes cur-t2-plus {
                        0%, 74% { transform: rotate(0deg); }
                        86%, 100% { transform: rotate(90deg); }
                    }
                    @keyframes cur-t2-plus-hover {
                        from { transform: rotate(0deg); }
                        to { transform: rotate(180deg) scale(1.15); }
                    }
                    @media (prefers-reduced-motion: reduce) {
                        .curator-t2-pill, .curator-t2-pill * { animation: none !important; transition: none !important; }
                    }
                `}
            </style>

            {/* Cintas traseras apiladas */}
            <div
                className="back-b pointer-events-none absolute inset-0 z-0"
                style={{
                    background: 'linear-gradient(100deg, #5e2549, #3f1730)',
                    clipPath: ribbonClip,
                }}
            />
            <div
                className="back-a pointer-events-none absolute inset-0 z-[1]"
                style={{
                    background: 'linear-gradient(100deg, #8a3f6f, #6a2c55)',
                    clipPath: ribbonClip,
                }}
            />

            {/* Marco frontal */}
            <div
                className="relative z-10 flex h-full w-full items-center justify-center p-[0.045em]"
                style={{
                    background: 'rgba(238, 196, 224, 0.55)',
                    clipPath: ribbonClip,
                }}
            >
                <div
                    className="relative flex h-full w-full items-center justify-center gap-[0.24em] overflow-hidden pl-[0.44em] pr-[0.56em]"
                    style={{
                        color: '#2b0620',
                        clipPath: ribbonClip,
                        background:
                            'repeating-linear-gradient(135deg, rgba(255,255,255,0.1) 0 1px, transparent 1px 4px), linear-gradient(100deg, #ecc3dc 0%, #b0588f 52%, #d79cc0 100%)',
                    }}
                >
                    <div
                        className="shine-overlay pointer-events-none absolute top-0 z-0 h-full w-1/2"
                        style={shineStyle}
                    />

                    <svg
                        className="relative z-10 h-[0.54em] w-[0.54em] shrink-0 overflow-visible"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <rect className="plus-box" x="2.5" y="2.5" width="19" height="19" rx="4" />
                        <path className="plus-sign" d="M12 7.5v9M7.5 12h9" />
                    </svg>

                    <span
                        className="relative z-10 text-[0.4em] font-extrabold uppercase leading-none tracking-widest"
                        style={{ textShadow: '0 1px 0 rgba(255, 255, 255, 0.4)' }}
                    >
                        Curator II
                    </span>
                </div>
            </div>
        </div>
    );
};

export default CuratorT2Badge;
