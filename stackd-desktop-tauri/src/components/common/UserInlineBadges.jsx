import { resolveBadgeComponent } from '../profile/badges/badgeRegistry';

const UserInlineBadges = ({ badges = [], max = 3, fontSize = 26 }) => {
    if (!Array.isArray(badges) || badges.length === 0) return null;

    const resolved = badges
        .map((badge) => {
            const slug = typeof badge === 'string' ? badge : badge?.slug;
            const Component = resolveBadgeComponent(slug);
            if (!Component) return null;
            return {
                slug,
                label: badge?.name || slug,
                Component,
            };
        })
        .filter(Boolean)
        .slice(0, max);

    if (resolved.length === 0) return null;

    return (
        <span
            style={{ fontSize: `${fontSize}px` }}
            className="inline-flex flex-wrap items-center gap-[0.22em] leading-none align-middle"
        >
            {resolved.map(({ slug, label, Component }) => (
                <span
                    key={slug}
                    className="relative group/badge inline-flex items-center shrink-0"
                >
                    <Component />

                    {/* Tooltip */}
                    <span className="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 opacity-0 group-hover/badge:opacity-100 transition-all duration-150 z-30 whitespace-nowrap">
                        <span className="block bg-surface-elevated border border-line shadow-xl shadow-black/70 px-2 py-0.5 rounded-md text-[10px] font-bold text-ink-primary">
                            {label}
                        </span>
                    </span>
                </span>
            ))}
        </span>
    );
};

export default UserInlineBadges;