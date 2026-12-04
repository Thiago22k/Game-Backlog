import { useState } from 'react';
import { Link, useOutletContext, useParams } from 'react-router-dom';
import {
    Lock,
    CheckCircle2,
    Pin,
    Clock,
    Calendar,
    MessageSquare,
    Heart,
    Layers,
    Sparkles,
    ChevronRight,
} from 'lucide-react';
import { resolveBadgeComponent } from '../../components/profile/badges/badgeRegistry';

const formatPlaytime = (minutes) => {
    const hrs = Math.floor((minutes || 0) / 60);
    const mins = (minutes || 0) % 60;
    if (hrs === 0) return `${mins}m`;
    return mins > 0 ? `${hrs}h ${mins}m` : `${hrs}h`;
};

const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });
};

const ProfileBadges = () => {
    const { username } = useParams();
    const {
        isOwner,
        badgesData,
        badgesLoading,
        openCustomizeBadges,
    } = useOutletContext();

    const [selectedGroupKey, setSelectedGroupKey] = useState(null);

    const badges = badgesData?.badges || [];
    const upcomingBadges = badgesData?.upcomingBadges || [];
    const displayedBadges = badgesData?.displayedBadges || [];

    const unlockedCount = badges.filter((b) => b.unlocked).length;
    const activeBadge =
        badges.find((b) => b.groupKey === selectedGroupKey) ||
        badges.find((b) => b.unlocked) ||
        badges[0] ||
        null;

    const focusClasses = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus';

    if (badgesLoading) {
        return (
            <div className="flex justify-center items-center py-24">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-selection" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Cabecera limpia al estilo ProfileStats */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h3 className="text-3xl font-black text-ink-primary tracking-tight">
                        {isOwner ? 'Your Badges & Rewards' : `${username}'s Badges`}
                    </h3>
                    <p className="text-sm text-ink-secondary mt-1">
                        <span className="font-bold text-ink-primary">{unlockedCount}</span> of {badges.length} badges unlocked
                        {displayedBadges.length > 0 && (
                            <span className="text-ink-muted"> · {displayedBadges.length}/3 pinned to profile</span>
                        )}
                    </p>
                </div>

                {isOwner && (
                    <button
                        type="button"
                        onClick={openCustomizeBadges}
                        className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-surface-card hover:bg-surface-hover shadow-md shadow-black/30 text-ink-primary text-xs font-black uppercase tracking-wider transition-all duration-200 hover:-translate-y-0.5 cursor-pointer ${focusClasses}`}
                    >
                        <Pin size={14} className="text-selection" />
                        Choose Featured (Max 3)
                    </button>
                )}
            </div>

            {/* Grid de Badges Activos */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-5">
                {badges.map((badge) => {
                    const BadgeComponent = resolveBadgeComponent(badge.activeSlug);
                    const isPinned = displayedBadges.some((d) => d.groupKey === badge.groupKey);
                    const isSelected = activeBadge?.groupKey === badge.groupKey;

                    return (
                        <button
                            key={badge.groupKey}
                            type="button"
                            onClick={() => setSelectedGroupKey(badge.groupKey)}
                            className={`text-left rounded-2xl p-5 shadow-md shadow-black/30 transition-all duration-200 flex flex-col justify-between gap-4 cursor-pointer group ${focusClasses} ${isSelected
                                ? 'bg-surface-elevated ring-2 ring-selection shadow-xl shadow-black/50 -translate-y-1'
                                : badge.unlocked
                                    ? 'bg-surface-card hover:bg-surface-hover hover:-translate-y-1'
                                    : 'bg-surface-card/65 hover:bg-surface-card opacity-80 hover:opacity-100'
                                }`}
                        >
                            <div>
                                <div className="flex items-start justify-between gap-3 mb-3.5">
                                    <div className={`text-4xl ${!badge.unlocked ? 'grayscale opacity-70' : ''}`}>
                                        {BadgeComponent && <BadgeComponent />}
                                    </div>

                                    <div className="flex items-center gap-1.5 flex-wrap justify-end">
                                        {isPinned && (
                                            <span
                                                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-selection/15 text-selection"
                                                title="Displayed on profile header"
                                            >
                                                <Pin size={10} />
                                                Pinned
                                            </span>
                                        )}

                                        {badge.unlocked ? (
                                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-status-success/15 text-status-success">
                                                <CheckCircle2 size={11} />
                                                {badge.totalTiers > 1
                                                    ? badge.isMaxTier
                                                        ? 'Max Tier'
                                                        : `Tier ${badge.currentTier}/${badge.totalTiers}`
                                                    : 'Unlocked'}
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-surface-deep text-ink-muted">
                                                <Lock size={10} />
                                                Locked
                                            </span>
                                        )}
                                    </div>
                                </div>

                                <h4 className="text-base font-black text-ink-primary group-hover:text-action transition-colors mb-1">
                                    {badge.name}
                                </h4>
                                <p className="text-xs text-ink-secondary leading-relaxed">
                                    {badge.nextTier && badge.unlocked && (
                                        <span className="font-bold text-selection mr-1">
                                            Next ({badge.nextTier.name}):
                                        </span>
                                    )}
                                    {badge.description}
                                </p>
                            </div>

                            {/* Bloque de progreso hacia el tier actual/próximo */}
                            <div className="bg-surface-deep rounded-xl px-3.5 py-3 space-y-2">
                                {badge.automatic ? (
                                    <>
                                        <div className="flex items-center justify-between text-xs">
                                            <span className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                                                {badge.isMaxTier
                                                    ? 'All Tiers Completed'
                                                    : badge.nextTier && badge.unlocked
                                                        ? `Tier ${badge.nextTier.tier} Progress`
                                                        : 'Progress'}
                                            </span>
                                            <span className="font-black text-ink-primary">
                                                {badge.progress.raw} / {badge.progress.target}
                                            </span>
                                        </div>
                                        <div className="w-full h-1.5 rounded-full bg-surface-card overflow-hidden">
                                            <div
                                                className={`h-full rounded-full transition-all duration-500 ${badge.isMaxTier ? 'bg-status-success' : 'bg-action'
                                                    }`}
                                                style={{ width: `${badge.progress.percent}%` }}
                                            />
                                        </div>
                                    </>
                                ) : (
                                    <div className="flex items-center justify-between text-xs text-ink-secondary">
                                        <span className="font-semibold">
                                            {badge.unlocked ? 'Granted by Stackd' : 'Exclusive supporter badge'}
                                        </span>
                                        {badge.unlockedAt && (
                                            <span className="font-bold text-ink-primary">
                                                {formatDate(badge.unlockedAt)}
                                            </span>
                                        )}
                                    </div>
                                )}

                                <div className="flex items-center justify-between text-[11px] font-semibold text-ink-muted pt-0.5">
                                    <span>
                                        {badge.unlockedAt
                                            ? `Earned ${formatDate(badge.unlockedAt)}`
                                            : 'Inspect unlock details'}
                                    </span>
                                    <ChevronRight
                                        size={14}
                                        className={`transition-transform ${isSelected ? 'text-selection translate-x-0.5' : 'text-ink-muted'
                                            }`}
                                    />
                                </div>
                            </div>
                        </button>
                    );
                })}
            </div>

            {/* Panel de Tiers, Requisitos y Evidencia */}
            {activeBadge && (
                <div className="bg-surface-card rounded-2xl p-6 shadow-md shadow-black/30 space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-3.5">
                            <div className="text-4xl shrink-0">
                                {(() => {
                                    const Comp = resolveBadgeComponent(activeBadge.activeSlug);
                                    return Comp ? <Comp /> : null;
                                })()}
                            </div>
                            <div>
                                <h4 className="text-base font-bold text-ink-primary">
                                    {activeBadge.name} — Unlock Criteria & Evidence
                                </h4>
                                <p className="text-xs text-ink-secondary mt-0.5">
                                    {activeBadge.description}
                                </p>
                            </div>
                        </div>

                        {activeBadge.unlockedAt && (
                            <span className="text-[11px] font-black uppercase tracking-wider text-status-success bg-surface-deep px-3.5 py-1.5 rounded-full self-start sm:self-center">
                                Earned {formatDate(activeBadge.unlockedAt)}
                            </span>
                        )}
                    </div>

                    {/* Ruta de Tiers (si tiene más de 1 nivel) */}
                    {activeBadge.totalTiers > 1 && (
                        <div>
                            <p className="text-[11px] font-black uppercase tracking-widest text-ink-muted mb-3">
                                Tier Progression
                            </p>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                {activeBadge.tiers.map((t) => {
                                    const TierComp = resolveBadgeComponent(t.slug);
                                    return (
                                        <div
                                            key={t.slug}
                                            className={`p-3.5 rounded-xl bg-surface-deep flex flex-col justify-between gap-2 ${!t.unlocked ? 'opacity-65' : ''
                                                }`}
                                        >
                                            <div className="flex items-center justify-between gap-2">
                                                <div className={`text-2xl ${!t.unlocked ? 'grayscale' : ''}`}>
                                                    {TierComp && <TierComp />}
                                                </div>
                                                {t.unlocked ? (
                                                    <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-status-success">
                                                        <CheckCircle2 size={12} />
                                                        Unlocked
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-ink-muted">
                                                        <Lock size={11} />
                                                        Tier {t.tier}
                                                    </span>
                                                )}
                                            </div>
                                            <div>
                                                <p className="text-xs font-bold text-ink-primary">
                                                    {t.name}
                                                </p>
                                                <p className="text-[11px] text-ink-secondary mt-0.5 leading-snug">
                                                    {t.description}
                                                </p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* Evidencia: Completionist & Backlog Slayer */}
                    {(activeBadge.groupKey === 'completionist' || activeBadge.groupKey === 'backlog_slayer') && (
                        <div>
                            <p className="text-[11px] font-black uppercase tracking-widest text-ink-muted mb-3">
                                {activeBadge.groupKey === 'backlog_slayer'
                                    ? `Slain Backlog Games (${activeBadge.evidence.length})`
                                    : `Verified Completed Games (${activeBadge.evidence.length})`}
                            </p>
                            {activeBadge.evidence.length === 0 ? (
                                <div className="bg-surface-deep rounded-xl p-5 text-center">
                                    <p className="text-xs font-bold uppercase tracking-widest text-ink-muted">
                                        {activeBadge.groupKey === 'backlog_slayer'
                                            ? 'No backlog games completed with 2+ hours of verified playtime yet'
                                            : 'No completed games with 2+ hours of verified playtime yet'}
                                    </p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                                    {activeBadge.evidence.map((g) => (
                                        <Link
                                            key={g.igdb_game_id}
                                            to={g.game_slug ? `/game/${g.game_slug}` : '#'}
                                            className={`flex items-center gap-3 p-3 rounded-xl bg-surface-deep hover:bg-surface-hover hover:-translate-y-1 transition-all duration-200 group min-w-0 ${focusClasses}`}
                                        >
                                            {g.cover_image_id ? (
                                                <img
                                                    src={`https://images.igdb.com/igdb/image/upload/t_cover_small/${g.cover_image_id}.jpg`}
                                                    alt={g.game_name}
                                                    className="w-10 h-14 object-cover rounded-lg shrink-0 shadow-md shadow-black/40"
                                                    loading="lazy"
                                                />
                                            ) : (
                                                <div className="w-10 h-14 rounded-lg bg-surface-elevated shrink-0" />
                                            )}
                                            <div className="min-w-0">
                                                <p className="text-xs font-bold text-ink-primary group-hover:text-action transition-colors truncate">
                                                    {g.game_name}
                                                </p>
                                                <p className="text-[11px] font-semibold text-ink-secondary flex items-center gap-1 mt-1">
                                                    <Clock size={11} className="text-status-success" />
                                                    {formatPlaytime(g.playtime_minutes)}
                                                </p>
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* Evidencia: Critic */}
                    {activeBadge.groupKey === 'critic' && (
                        <div>
                            <p className="text-[11px] font-black uppercase tracking-widest text-ink-muted mb-3">
                                Qualifying Reviews ({activeBadge.evidence.length})
                            </p>
                            {activeBadge.evidence.length === 0 ? (
                                <div className="bg-surface-deep rounded-xl p-5 text-center">
                                    <p className="text-xs font-bold uppercase tracking-widest text-ink-muted">
                                        No reviews with 120+ characters and 2+ community interactions yet
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-2.5">
                                    {activeBadge.evidence.map((rev) => (
                                        <Link
                                            key={rev.id}
                                            to={`/profile/${username}/reviews/${rev.id}`}
                                            className={`block p-4 rounded-xl bg-surface-deep hover:bg-surface-hover hover:-translate-y-0.5 transition-all duration-200 group ${focusClasses}`}
                                        >
                                            <div className="flex items-center justify-between gap-2 mb-1.5">
                                                <span className="text-sm font-bold text-ink-primary group-hover:text-action transition-colors">
                                                    {rev.game_name}
                                                </span>
                                                <div className="flex items-center gap-3 text-xs font-bold text-ink-secondary">
                                                    <span className="inline-flex items-center gap-1">
                                                        <Heart size={12} className="text-rose-400" />
                                                        {rev.likes_count}
                                                    </span>
                                                    <span className="inline-flex items-center gap-1">
                                                        <MessageSquare size={12} />
                                                        {rev.comments_count}
                                                    </span>
                                                </div>
                                            </div>
                                            <p className="text-xs text-ink-secondary line-clamp-2 italic">
                                                "{rev.excerpt}..."
                                            </p>
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* Evidencia: Curator */}
                    {activeBadge.groupKey === 'curator' && (
                        <div>
                            <p className="text-[11px] font-black uppercase tracking-widest text-ink-muted mb-3">
                                Qualifying Public Collections ({activeBadge.evidence.length})
                            </p>
                            {activeBadge.evidence.length === 0 ? (
                                <div className="bg-surface-deep rounded-xl p-5 text-center">
                                    <p className="text-xs font-bold uppercase tracking-widest text-ink-muted">
                                        No public collections with 5+ games and 2+ likes yet
                                    </p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    {activeBadge.evidence.map((col) => (
                                        <Link
                                            key={col.id}
                                            to={`/collections/${col.id}`}
                                            className={`flex items-center justify-between p-4 rounded-xl bg-surface-deep hover:bg-surface-hover hover:-translate-y-0.5 transition-all duration-200 group ${focusClasses}`}
                                        >
                                            <div className="min-w-0">
                                                <p className="text-sm font-bold text-ink-primary group-hover:text-action transition-colors truncate">
                                                    {col.title}
                                                </p>
                                                <p className="text-xs font-semibold text-ink-secondary flex items-center gap-2 mt-1">
                                                    <span className="inline-flex items-center gap-1">
                                                        <Layers size={12} />
                                                        {col.games_count} games
                                                    </span>
                                                    <span>·</span>
                                                    <span className="inline-flex items-center gap-1">
                                                        <Heart size={12} className="text-rose-400" />
                                                        {col.likes_count} likes
                                                    </span>
                                                </p>
                                            </div>
                                            <ChevronRight size={16} className="text-ink-muted group-hover:text-ink-primary transition-colors shrink-0" />
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* Evidencia: Founder / 1 Year */}
                    {(activeBadge.groupKey === 'founder' || activeBadge.groupKey === '1_year') &&
                        activeBadge.evidence[0]?.joined_at && (
                            <div className="flex items-center gap-3 text-xs font-semibold text-ink-secondary bg-surface-deep px-4 py-3.5 rounded-xl">
                                <Calendar size={16} className="text-selection shrink-0" />
                                <span>
                                    Member since{' '}
                                    <strong className="text-ink-primary font-black">
                                        {formatDate(activeBadge.evidence[0].joined_at)}
                                    </strong>
                                    {typeof activeBadge.evidence[0].days === 'number' &&
                                        ` (${activeBadge.evidence[0].days} days on Stackd)`}
                                </span>
                            </div>
                        )}

                    {/* Evidencia: Supporter */}
                    {activeBadge.groupKey === 'supporter' && (
                        <div className="bg-surface-deep px-4 py-3.5 rounded-xl">
                            <p className="text-xs font-semibold text-ink-secondary">
                                {activeBadge.unlocked
                                    ? 'Thank you for directly supporting Stackd development and community!'
                                    : 'Awarded to community members who directly support Stackd.'}
                            </p>
                        </div>
                    )}

                    {/* Evidencia: Steam Linked */}
                    {activeBadge.groupKey === 'steam_linked' && (
                        <div className="bg-surface-deep px-4 py-3.5 rounded-xl">
                            {activeBadge.evidence[0] ? (
                                <p className="text-xs font-semibold text-ink-secondary">
                                    Steam account{' '}
                                    {activeBadge.evidence[0].persona_name && (
                                        <strong className="text-ink-primary font-black">
                                            {activeBadge.evidence[0].persona_name}{' '}
                                        </strong>
                                    )}
                                    connected and synced
                                    {activeBadge.evidence[0].last_sync_at &&
                                        ` (last sync ${formatDate(activeBadge.evidence[0].last_sync_at)})`}.
                                </p>
                            ) : (
                                <p className="text-xs font-semibold text-ink-secondary">
                                    Link your Steam account in Settings and sync your library to unlock this badge.
                                </p>
                            )}
                        </div>
                    )}

                    {/* Evidencia: Desktop Pioneer */}
                    {activeBadge.groupKey === 'desktop_pioneer' && (
                        <div>
                            <p className="text-[11px] font-black uppercase tracking-widest text-ink-muted mb-3">
                                Recorded Desktop Sessions ({activeBadge.evidence.length})
                            </p>
                            {activeBadge.evidence.length === 0 ? (
                                <div className="bg-surface-deep rounded-xl p-5 text-center">
                                    <p className="text-xs font-bold uppercase tracking-widest text-ink-muted">
                                        No desktop gaming sessions of 15+ minutes recorded yet
                                    </p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                                    {activeBadge.evidence.map((s) => (
                                        <Link
                                            key={s.id}
                                            to={s.game_slug ? `/game/${s.game_slug}` : '#'}
                                            className={`flex items-center gap-3 p-3 rounded-xl bg-surface-deep hover:bg-surface-hover hover:-translate-y-1 transition-all duration-200 group min-w-0 ${focusClasses}`}
                                        >
                                            {s.cover_image_id ? (
                                                <img
                                                    src={`https://images.igdb.com/igdb/image/upload/t_cover_small/${s.cover_image_id}.jpg`}
                                                    alt={s.game_name}
                                                    className="w-10 h-14 object-cover rounded-lg shrink-0 shadow-md shadow-black/40"
                                                    loading="lazy"
                                                />
                                            ) : (
                                                <div className="w-10 h-14 rounded-lg bg-surface-elevated shrink-0" />
                                            )}
                                            <div className="min-w-0">
                                                <p className="text-xs font-bold text-ink-primary group-hover:text-action transition-colors truncate">
                                                    {s.game_name}
                                                </p>
                                                <p className="text-[11px] font-semibold text-ink-secondary flex items-center gap-1 mt-1">
                                                    <Clock size={11} className="text-status-success" />
                                                    {formatPlaytime(s.duration_minutes)}
                                                </p>
                                                {s.started_at && (
                                                    <p className="text-[10px] text-ink-muted mt-0.5">
                                                        {formatDate(s.started_at)}
                                                    </p>
                                                )}
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            )}

            {/* Próximas insignias en camino */}
            {upcomingBadges.length > 0 && (
                <div className="bg-surface-card rounded-2xl p-6 shadow-md shadow-black/30 space-y-4">
                    <div className="flex items-center gap-2">
                        <Sparkles size={15} className="text-action" />
                        <h4 className="text-[11px] font-black uppercase tracking-widest text-ink-muted">
                            Upcoming Badges · Progress Tracking
                        </h4>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {upcomingBadges.map((item) => (
                            <div
                                key={item.groupKey}
                                className="p-4 rounded-xl bg-surface-deep flex flex-col justify-between gap-2.5"
                            >
                                <div>
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-xs font-black text-ink-primary">
                                            {item.name}
                                        </span>
                                        <span className="text-[11px] font-bold text-ink-muted">
                                            {item.progress.raw} / {item.progress.target}
                                        </span>
                                    </div>
                                    <p className="text-[11px] text-ink-secondary mt-1 line-clamp-2 leading-relaxed">
                                        {item.description}
                                    </p>
                                </div>

                                <div className="w-full h-1.5 rounded-full bg-surface-card overflow-hidden">
                                    <div
                                        className="h-full bg-action rounded-full transition-all duration-500"
                                        style={{ width: `${item.progress.percent}%` }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProfileBadges;