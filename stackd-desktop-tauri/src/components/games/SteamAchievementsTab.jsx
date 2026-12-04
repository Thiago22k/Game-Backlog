import { useCallback, useEffect, useMemo, useState } from 'react';
import { Trophy, RefreshCw, Search, Eye, Sparkles, Lock } from 'lucide-react';
import toast from 'react-hot-toast';
import axios from '../../api/axios';
import { ENDPOINTS } from '../../utils/constants';
import SteamIcon from '../../assets/steam-icon.svg?react';

const formatUnlockDate = (isoDate) => {
    if (!isoDate) return null;
    try {
        return new Date(isoDate).toLocaleDateString(undefined, {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    } catch {
        return null;
    }
};

const SteamAchievementsTab = ({ gameId, onLoaded }) => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [filter, setFilter] = useState('all'); // 'all' | 'unlocked' | 'locked' | 'rare'
    const [search, setSearch] = useState('');
    const [revealedSpoilers, setRevealedSpoilers] = useState({});

    const focusClasses = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus';

    const fetchAchievements = useCallback(
        async (forceRefresh = false) => {
            if (!gameId) return;
            if (forceRefresh) setRefreshing(true);
            else setLoading(true);

            try {
                const url = forceRefresh
                    ? `${ENDPOINTS.STEAM.GAME_ACHIEVEMENTS(gameId)}?refresh=1`
                    : ENDPOINTS.STEAM.GAME_ACHIEVEMENTS(gameId);
                const res = await axios.get(url);
                setData(res.data);
                if (onLoaded) onLoaded(res.data);
                if (forceRefresh) toast.success('Achievements refreshed');
            } catch {
                toast.error('Could not load Steam achievements');
            } finally {
                setLoading(false);
                setRefreshing(false);
            }
        },
        [gameId, onLoaded]
    );

    useEffect(() => {
        fetchAchievements(false);
    }, [fetchAchievements]);

    const filteredAchievements = useMemo(() => {
        const list = data?.achievements || [];
        const q = search.trim().toLowerCase();

        return list.filter((ach) => {
            if (filter === 'unlocked' && !ach.unlocked) return false;
            if (filter === 'locked' && ach.unlocked) return false;
            if (filter === 'rare' && !ach.is_rare) return false;

            if (!q) return true;
            const isHiddenLocked = ach.hidden && !ach.unlocked && !revealedSpoilers[ach.api_name];
            if (isHiddenLocked) {
                return ach.display_name?.toLowerCase().includes(q);
            }
            return (
                ach.display_name?.toLowerCase().includes(q) ||
                ach.description?.toLowerCase().includes(q)
            );
        });
    }, [data, filter, search, revealedSpoilers]);

    if (loading) {
        return (
            <div className="animate-pulse space-y-5">
                <div className="h-32 rounded-2xl bg-surface-card shadow-md shadow-black/30" />
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {Array.from({ length: 6 }).map((_, idx) => (
                        <div key={idx} className="h-20 rounded-2xl bg-surface-card shadow-md shadow-black/30" />
                    ))}
                </div>
            </div>
        );
    }

    if (!data?.supported) {
        return (
            <div className="rounded-2xl bg-surface-card p-6 shadow-md shadow-black/30">
                <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-line-subtle py-12 px-4 text-center">
                    <Trophy size={36} className="mb-3 text-ink-muted/50" />
                    <p className="text-xs font-black italic uppercase tracking-widest text-ink-muted">
                        No Steam achievements available
                    </p>
                    <p className="mt-1.5 text-xs text-ink-secondary">
                        This game does not have Steam achievement data mapped yet.
                    </p>
                </div>
            </div>
        );
    }

    const { summary, user_linked, user_synced } = data;

    return (
        <div className="animate-in fade-in space-y-6 duration-300">
            {/* Header & Progress Summary */}
            <div className="rounded-2xl bg-surface-card p-6 shadow-md shadow-black/30">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-3.5">
                        <div className="rounded-xl bg-[#00adee]/15 p-2.5 shrink-0">
                            <SteamIcon className="h-6 w-6 fill-[#00adee]" />
                        </div>
                        <div>
                            <h3 className="flex items-center gap-2.5 text-base font-bold text-ink-primary">
                                Steam Achievements
                                <span className="rounded-full bg-surface-deep px-2.5 py-0.5 text-xs font-black tabular-nums text-ink-secondary">
                                    {summary.total}
                                </span>
                            </h3>
                            <p className="mt-0.5 text-xs text-ink-secondary">
                                {user_synced
                                    ? `You have unlocked ${summary.unlocked} of ${summary.total} achievements (${summary.percent}%)`
                                    : user_linked
                                        ? 'Make sure your Steam Game Details are set to Public to track personal progress'
                                        : 'Global Steam achievement list and rarity'}
                            </p>
                        </div>
                    </div>

                    {user_linked && (
                        <button
                            type="button"
                            onClick={() => fetchAchievements(true)}
                            disabled={refreshing}
                            className={`inline-flex cursor-pointer items-center gap-2 self-start rounded-xl bg-surface-deep px-4 py-2.5 text-xs font-black uppercase tracking-wider text-ink-primary transition-all duration-200 hover:-translate-y-0.5 hover:bg-surface-hover disabled:cursor-not-allowed disabled:opacity-50 sm:self-auto ${focusClasses}`}
                        >
                            <RefreshCw size={13} className={refreshing ? 'animate-spin' : ''} />
                            {refreshing ? 'Refreshing...' : 'Refresh'}
                        </button>
                    )}
                </div>

                {user_synced && (
                    <div className="mt-5 rounded-xl bg-surface-deep p-4 space-y-2.5">
                        <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-card">
                            <div
                                className="h-full rounded-full bg-gradient-to-r from-[#00adee] to-status-success transition-all duration-500"
                                style={{ width: `${summary.percent}%` }}
                            />
                        </div>
                        <div className="flex items-center justify-between text-xs">
                            <span className="font-black uppercase tracking-widest text-ink-secondary tabular-nums">
                                {summary.percent}% Completed
                            </span>
                            {summary.rare_total > 0 && (
                                <span className="inline-flex items-center gap-1 font-bold text-amber-400 tabular-nums">
                                    <Sparkles size={12} />
                                    {summary.rare_unlocked}/{summary.rare_total} Rare (≤10%)
                                </span>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* Filters & Search */}
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div className="flex flex-wrap gap-2">
                    {(user_synced
                        ? [
                            { id: 'all', label: `All (${summary.total})` },
                            { id: 'unlocked', label: `Unlocked (${summary.unlocked})` },
                            {
                                id: 'locked',
                                label: `Locked (${summary.total - summary.unlocked})`,
                            },
                            { id: 'rare', label: `Rare (${summary.rare_total})` },
                        ]
                        : [
                            { id: 'all', label: `All (${summary.total})` },
                            { id: 'rare', label: `Rare (${summary.rare_total})` },
                        ]
                    ).map((btn) => (
                        <button
                            key={btn.id}
                            type="button"
                            onClick={() => setFilter(btn.id)}
                            className={`cursor-pointer rounded-xl px-3.5 py-2 text-xs font-black uppercase tracking-wider transition-all duration-200 ${focusClasses} ${filter === btn.id
                                    ? 'bg-selection text-selection-ink shadow-md shadow-black/30'
                                    : 'bg-surface-card text-ink-secondary shadow-sm shadow-black/20 hover:bg-surface-hover hover:text-ink-primary'
                                }`}
                        >
                            {btn.label}
                        </button>
                    ))}
                </div>

                <div className="relative sm:w-64">
                    <Search
                        size={14}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted"
                    />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search achievements..."
                        className={`w-full rounded-xl bg-surface-card py-2 pl-9 pr-3.5 text-xs font-medium text-ink-primary placeholder:text-ink-muted shadow-md shadow-black/30 transition-colors hover:bg-surface-hover/60 focus:bg-surface-elevated focus:outline-none focus-visible:ring-2 focus-visible:ring-selection`}
                    />
                </div>
            </div>

            {/* Achievements Grid */}
            {filteredAchievements.length === 0 ? (
                <div className="rounded-2xl bg-surface-card p-6 shadow-md shadow-black/30">
                    <div className="flex items-center justify-center rounded-xl border-2 border-dashed border-line-subtle py-10 px-4">
                        <p className="text-xs font-black italic uppercase tracking-widest text-ink-muted">
                            No achievements match your current filter
                        </p>
                    </div>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {filteredAchievements.map((ach) => {
                        const isHiddenLocked =
                            ach.hidden && !ach.unlocked && !revealedSpoilers[ach.api_name];
                        const iconSrc = ach.unlocked
                            ? ach.icon_url
                            : ach.icon_gray_url || ach.icon_url;
                        const unlockDate = formatUnlockDate(ach.unlocked_at);

                        return (
                            <div
                                key={ach.api_name}
                                className={`flex items-center gap-3.5 rounded-2xl p-4 shadow-md shadow-black/30 transition-all duration-200 group ${ach.unlocked
                                        ? 'bg-surface-card hover:bg-surface-hover hover:-translate-y-1'
                                        : 'bg-surface-card/60 opacity-75 hover:opacity-100'
                                    }`}
                            >
                                {/* Icon */}
                                <div
                                    className={`relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-surface-deep ${ach.is_rare && ach.unlocked
                                            ? 'ring-2 ring-amber-400/70'
                                            : ach.unlocked
                                                ? 'ring-1 ring-status-success/40'
                                                : ''
                                        }`}
                                >
                                    {iconSrc ? (
                                        <img
                                            src={iconSrc}
                                            alt={ach.display_name}
                                            className={`h-full w-full object-cover ${!ach.unlocked ? 'opacity-70 grayscale' : ''
                                                }`}
                                            loading="lazy"
                                        />
                                    ) : (
                                        <div className="flex h-full w-full items-center justify-center">
                                            <Trophy size={20} className="text-ink-muted" />
                                        </div>
                                    )}
                                </div>

                                {/* Details */}
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-start justify-between gap-2">
                                        <p
                                            className={`truncate text-sm font-bold transition-colors ${ach.unlocked
                                                    ? 'text-ink-primary group-hover:text-action'
                                                    : 'text-ink-secondary'
                                                }`}
                                            title={ach.display_name}
                                        >
                                            {ach.display_name}
                                        </p>
                                        {ach.global_percent !== null && (
                                            <span
                                                className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-black tabular-nums ${ach.is_rare
                                                        ? 'bg-amber-400/15 text-amber-400'
                                                        : 'bg-surface-deep text-ink-secondary'
                                                    }`}
                                                title="Percentage of Steam players who unlocked this"
                                            >
                                                {ach.global_percent}%
                                            </span>
                                        )}
                                    </div>

                                    {isHiddenLocked ? (
                                        <div className="mt-1 flex items-center gap-2">
                                            <span className="inline-flex items-center gap-1 text-xs italic text-ink-muted">
                                                <Lock size={11} /> Hidden achievement
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setRevealedSpoilers((prev) => ({
                                                        ...prev,
                                                        [ach.api_name]: true,
                                                    }))
                                                }
                                                className={`inline-flex cursor-pointer items-center gap-1 rounded-sm text-[11px] font-bold text-action transition-colors hover:text-action-hover hover:underline ${focusClasses}`}
                                            >
                                                <Eye size={11} /> Reveal
                                            </button>
                                        </div>
                                    ) : (
                                        <p className="mt-0.5 line-clamp-2 text-xs text-ink-secondary leading-relaxed">
                                            {ach.description || 'No description provided.'}
                                        </p>
                                    )}

                                    {ach.unlocked && unlockDate && (
                                        <p className="mt-1.5 text-[10px] font-black uppercase tracking-wider text-status-success">
                                            Unlocked {unlockDate}
                                        </p>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default SteamAchievementsTab;