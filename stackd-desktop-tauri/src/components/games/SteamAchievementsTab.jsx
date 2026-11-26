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
            <div className="animate-pulse space-y-4">
                <div className="h-28 rounded-2xl bg-surface-card" />
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    {Array.from({ length: 6 }).map((_, idx) => (
                        <div key={idx} className="h-20 rounded-xl bg-surface-card" />
                    ))}
                </div>
            </div>
        );
    }

    if (!data?.supported) {
        return (
            <div className="rounded-2xl border border-dashed border-line bg-surface-card p-12 text-center">
                <Trophy size={44} className="mx-auto mb-3 text-ink-muted" />
                <p className="mb-1 font-medium text-ink-primary">
                    No Steam achievements available
                </p>
                <p className="text-xs text-ink-secondary">
                    This game does not have Steam achievement data mapped yet.
                </p>
            </div>
        );
    }

    const { summary, user_linked, user_synced } = data;

    return (
        <div className="animate-in fade-in space-y-6 duration-300">
            {/* Header & Progress Summary */}
            <div className="rounded-2xl border border-line-subtle bg-surface-card p-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-[#00adee]/15 p-2.5">
                            <SteamIcon className="h-6 w-6 fill-[#00adee]" />
                        </div>
                        <div>
                            <h3 className="flex items-center gap-2 text-lg font-bold text-ink-primary">
                                Steam Achievements
                                <span className="rounded-full bg-surface-elevated px-2 py-0.5 text-xs font-semibold tabular-nums text-ink-secondary">
                                    {summary.total}
                                </span>
                            </h3>
                            <p className="text-xs text-ink-secondary">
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
                            className="inline-flex cursor-pointer items-center gap-2 self-start rounded-lg border border-line bg-surface-elevated px-3.5 py-2 text-xs font-semibold text-ink-primary transition-colors hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:cursor-not-allowed disabled:opacity-50 sm:self-auto"
                        >
                            <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} />
                            {refreshing ? 'Refreshing...' : 'Refresh'}
                        </button>
                    )}
                </div>

                {user_synced && (
                    <div className="mt-5 space-y-2">
                        <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-deep">
                            <div
                                className="h-full rounded-full bg-gradient-to-r from-[#00adee] to-status-success transition-all duration-500"
                                style={{ width: `${summary.percent}%` }}
                            />
                        </div>
                        <div className="flex items-center justify-between text-xs text-ink-secondary">
                            <span className="tabular-nums">{summary.percent}% Completed</span>
                            {summary.rare_total > 0 && (
                                <span className="inline-flex items-center gap-1 font-medium text-amber-400 tabular-nums">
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
                            className={`cursor-pointer rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus ${filter === btn.id
                                    ? 'bg-selection text-selection-ink'
                                    : 'bg-surface-card text-ink-secondary hover:bg-surface-hover hover:text-ink-primary'
                                }`}
                        >
                            {btn.label}
                        </button>
                    ))}
                </div>

                <div className="relative sm:w-64">
                    <Search
                        size={15}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted"
                    />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search achievements..."
                        className="w-full rounded-lg border border-line bg-surface-card py-1.5 pl-9 pr-3 text-xs text-ink-primary placeholder:text-ink-muted transition-colors hover:border-line-strong focus:border-selection focus:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                    />
                </div>
            </div>

            {/* Achievements Grid */}
            {filteredAchievements.length === 0 ? (
                <div className="rounded-xl bg-surface-card p-8 text-center text-sm text-ink-secondary">
                    No achievements match your current filter.
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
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
                                className={`flex items-center gap-3.5 rounded-xl border p-3.5 transition-all ${ach.unlocked
                                        ? ach.is_rare
                                            ? 'border-amber-400/40 bg-surface-card shadow-sm shadow-amber-500/5'
                                            : 'border-status-success/25 bg-surface-card'
                                        : 'border-line-subtle bg-surface-card/70 opacity-80 hover:opacity-100'
                                    }`}
                            >
                                {/* Icon */}
                                <div
                                    className={`relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-surface-deep ${ach.is_rare && ach.unlocked ? 'ring-2 ring-amber-400/70' : ''
                                        }`}
                                >
                                    {iconSrc ? (
                                        <img
                                            src={iconSrc}
                                            alt={ach.display_name}
                                            className={`h-full w-full object-cover ${!ach.unlocked ? 'opacity-75 grayscale' : ''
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
                                            className="truncate text-sm font-bold text-ink-primary"
                                            title={ach.display_name}
                                        >
                                            {ach.display_name}
                                        </p>
                                        {ach.global_percent !== null && (
                                            <span
                                                className={`shrink-0 rounded px-1.5 py-0.5 text-[11px] font-semibold tabular-nums ${ach.is_rare
                                                        ? 'bg-amber-400/15 text-amber-300'
                                                        : 'bg-surface-elevated text-ink-secondary'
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
                                                className="inline-flex cursor-pointer items-center gap-1 rounded-sm text-[11px] font-medium text-action transition-colors hover:text-action-hover hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                                            >
                                                <Eye size={11} /> Reveal
                                            </button>
                                        </div>
                                    ) : (
                                        <p className="mt-0.5 line-clamp-2 text-xs text-ink-secondary">
                                            {ach.description || 'No description provided.'}
                                        </p>
                                    )}

                                    {ach.unlocked && unlockDate && (
                                        <p className="mt-1 text-[11px] text-status-success/90">
                                            Unlocked on {unlockDate}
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