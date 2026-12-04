const CriticT3Badge = ({ className = '' }) => {
    return (
        <div
            className={`critic-t3-pill group relative mb-[0.12em] inline-flex h-[0.8em] w-fit cursor-pointer items-center justify-center transition-transform duration-300 hover:-translate-y-[0.05em] ${className}`}
            title="Stackd Critic · Tier III"
        >
            <style>
                {`
                    /* Pliego trasero cobrizo que se abre en abanico */
                    .critic-t3-pill .folio-sheet {
                        transform-origin: 18% 85%;
                        transform: translate(0.07em, -0.07em) rotate(1.5deg);
                        animation: critic-t3-folio-idle 7s cubic-bezier(0.34, 1.56, 0.64, 1) infinite;
                    }
                    .critic-t3-pill:hover .folio-sheet {
                        animation: critic-t3-folio-hover 1.9s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
                    }

                    /* Cola y marco frontal */
                    .critic-t3-pill .folio-tail,
                    .critic-t3-pill .folio-frame {
                        transition: transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
                    }
                    .critic-t3-pill:hover .folio-tail {
                        transform: translate(-0.02em, 0.02em);
                    }
                    .critic-t3-pill:hover .folio-frame {
                        transform: translate(-0.03em, 0.03em);
                    }

                    /* Filetes editoriales superior e inferior */
                    .critic-t3-pill .rule-top {
                        transform-origin: left center;
                        animation: critic-t3-rule-idle 7s ease-in-out infinite;
                    }
                    .critic-t3-pill .rule-bottom {
                        transform-origin: right center;
                        animation: critic-t3-rule-idle 7s ease-in-out infinite;
                    }
                    .critic-t3-pill:hover .rule-top,
                    .critic-t3-pill:hover .rule-bottom {
                        animation: critic-t3-rule-hover 1.9s cubic-bezier(0.22, 1, 0.36, 1) forwards;
                    }

                    /* Comillas editoriales */
                    .critic-t3-pill .critic-quotes {
                        animation: critic-t3-quotes-idle 7s cubic-bezier(0.34, 1.56, 0.64, 1) infinite;
                    }
                    .critic-t3-pill:hover .critic-quotes {
                        animation: critic-t3-quotes-hover 1.9s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
                    }

                    /* Revelado letra por letra (10 pasos para "Critic III") */
                    .critic-t3-pill .type-live {
                        animation: critic-t3-type-idle 7s steps(10, end) infinite;
                    }
                    .critic-t3-pill:hover .type-live {
                        animation: critic-t3-type-hover 1.9s steps(10, end) forwards;
                    }

                    /* Cursor vertical mecanográfico */
                    .critic-t3-pill .type-cursor {
                        animation: critic-t3-cursor-idle 7s steps(1) infinite;
                    }
                    .critic-t3-pill:hover .type-cursor {
                        animation: critic-t3-cursor-hover 1.9s steps(1) forwards;
                    }

                    @keyframes critic-t3-folio-idle {
                        0%, 54%, 100% { transform: translate(0.07em, -0.07em) rotate(1.5deg); }
                        62%, 88% { transform: translate(0.19em, -0.17em) rotate(4.5deg); }
                    }
                    @keyframes critic-t3-rule-idle {
                        0%, 54%, 100% { transform: scaleX(0.35); opacity: 0.45; }
                        64%, 88% { transform: scaleX(1); opacity: 0.95; }
                    }
                    @keyframes critic-t3-quotes-idle {
                        0%, 54%, 100% { transform: scale(1) rotate(0deg); }
                        60%, 86% { transform: scale(1.16) rotate(-7deg); }
                    }
                    @keyframes critic-t3-type-idle {
                        0%, 55% { width: 100%; }
                        56% { width: 0%; }
                        74%, 100% { width: 100%; }
                    }
                    @keyframes critic-t3-cursor-idle {
                        0%, 54%, 92%, 100% { opacity: 0; }
                        55%, 60%, 64%, 68%, 72%, 76%, 81%, 86% { opacity: 1; }
                        58%, 62%, 66%, 70%, 74%, 79%, 84%, 89% { opacity: 0; }
                    }

                    @keyframes critic-t3-folio-hover {
                        0% { transform: translate(0.07em, -0.07em) rotate(1.5deg); }
                        16%, 100% { transform: translate(0.2em, -0.18em) rotate(5deg); }
                    }
                    @keyframes critic-t3-rule-hover {
                        0% { transform: scaleX(0.35); opacity: 0.45; }
                        25%, 100% { transform: scaleX(1); opacity: 1; }
                    }
                    @keyframes critic-t3-quotes-hover {
                        0% { transform: scale(1) rotate(0deg); }
                        16%, 100% { transform: scale(1.18) rotate(-7deg); }
                    }
                    @keyframes critic-t3-type-hover {
                        0% { width: 0%; }
                        46%, 100% { width: 100%; }
                    }
                    @keyframes critic-t3-cursor-hover {
                        0%, 8%, 16%, 24%, 32%, 40%, 48%, 58%, 68%, 78% { opacity: 1; }
                        4%, 12%, 20%, 28%, 36%, 44%, 53%, 63%, 73%, 84%, 100% { opacity: 0; }
                    }

                    @media (prefers-reduced-motion: reduce) {
                        .critic-t3-pill, .critic-t3-pill * { animation: none !important; transition: none !important; }
                    }
                `}
            </style>

            {/* Pliego trasero cobrizo */}
            <div
                className="folio-sheet pointer-events-none absolute inset-0 z-[1] rounded-md border border-[#fad6b9]/45"
                style={{
                    background: 'linear-gradient(120deg, #9c4b28 0%, #c87447 100%)',
                }}
            />

            {/* Cola del globo frontal */}
            <span
                className="folio-tail pointer-events-none absolute -bottom-[0.11em] left-[0.28em] z-[2] h-[0.21em] w-[0.25em]"
                style={{
                    background: '#f0be96',
                    clipPath: 'polygon(15% 0, 100% 0, 0 100%)',
                }}
            />

            {/* Marco exterior cobre-champán */}
            <div
                className="folio-frame relative z-[3] flex h-full w-full items-center justify-center rounded-md p-[0.055em] shadow-md"
                style={{
                    background: 'linear-gradient(110deg, #f3c6a0 0%, #a85430 50%, #f7d9be 100%)',
                }}
            >
                {/* Núcleo interior Bronce-Espresso */}
                <div
                    className="relative flex h-full w-full items-center justify-center gap-[0.25em] overflow-hidden rounded-[calc(0.375rem-0.055em)] px-[0.44em]"
                    style={{
                        color: '#f6d5b8',
                        background:
                            'repeating-linear-gradient(90deg, rgba(255, 255, 255, 0.025) 0 1px, transparent 1px 4px), linear-gradient(105deg, #24120b 0%, #3a1d12 52%, #1d0e08 100%)',
                    }}
                >
                    {/* Filetes editoriales */}
                    <span
                        className="rule-top pointer-events-none absolute left-[0.32em] right-[0.32em] top-[0.07em] h-[1px] opacity-45"
                        style={{
                            background:
                                'linear-gradient(90deg, transparent, rgba(246, 213, 184, 0.55), transparent)',
                            transform: 'scaleX(0.35)',
                        }}
                    />
                    <span
                        className="rule-bottom pointer-events-none absolute bottom-[0.07em] left-[0.32em] right-[0.32em] h-[1px] opacity-45"
                        style={{
                            background:
                                'linear-gradient(90deg, transparent, rgba(246, 213, 184, 0.55), transparent)',
                            transform: 'scaleX(0.35)',
                        }}
                    />

                    <svg
                        className="critic-quotes relative z-10 h-[0.43em] w-[0.43em] shrink-0"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                    >
                        <path d="M4 18v-6c0-4 2-6.5 6-7v3c-2 .5-3 1.5-3 4h3v6zm10 0v-6c0-4 2-6.5 6-7v3c-2 .5-3 1.5-3 4h3v6z" />
                    </svg>

                    {/* Texto con revelación letra por letra + cursor */}
                    <span className="relative z-10 inline-grid items-center text-[0.4em] font-extrabold italic uppercase leading-none tracking-widest">
                        <span className="invisible col-start-1 row-start-1 whitespace-nowrap" aria-hidden="true">
                            Critic III
                            <span className="inline-block w-[0.25em]" />
                        </span>
                        <span className="type-live col-start-1 row-start-1 inline-flex w-full items-center overflow-hidden whitespace-nowrap">
                            <span>Critic III</span>
                            <span
                                className="type-cursor ml-[0.14em] inline-block h-[0.95em] w-[0.11em] opacity-0"
                                style={{
                                    background: '#ffe2b8',
                                    boxShadow: '0 0 4px rgba(255, 226, 184, 0.7)',
                                }}
                                aria-hidden="true"
                            />
                        </span>
                    </span>
                </div>
            </div>
        </div>
    );
};

export default CriticT3Badge;