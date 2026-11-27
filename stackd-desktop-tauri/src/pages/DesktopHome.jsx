import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { invoke } from "@tauri-apps/api/core";
import {
    getLinkedExecutable,
    getAllLinkedExecutables,
} from "../utils/localExecutables";
import GameSettingsModal from "../components/games/GameSettingsModal";
import AddLocalGameModal from "../components/games/AddLocalGameModal";
import {
    Play,
    Plus,
    RefreshCw,
    Astroid,
    Gamepad2,
    Compass,
    LogIn,
    ArrowRight,
} from "lucide-react";
import toast from "react-hot-toast";
import axios from "../api/axios";
import { ENDPOINTS } from "../utils/constants";
import { useAuth } from "../context/AuthContext";
import { getGameCover } from "../utils/formatters";
import SteamLinkBanner from "../components/profile/SteamLinkBanner";
import SteamImportModal from "../components/settings/SteamImportModal";
import useSteamLinkPrompt from "../hooks/useSteamLinkPrompt";
import SteamIcon from "../assets/steam-icon.svg?react";
import isotipo from "../assets/isotipo.svg";
import logoStackd from "../assets/logotipo.svg";
import ContinuePlayingCard from "../components/games/ContinuePlayingCard";
import ReadyToPlayCard from "../components/games/ReadyToPlayCard";

function getPlaytimeMinutes(item) {
    if (!item) return 0;
    return Number(item.playtime_minutes ?? item.playtime_forever ?? 0);
}

export default function DesktopHome() {
    const { user } = useAuth();
    const navigate = useNavigate();

    const [userGames, setUserGames] = useState([]);
    const [recommendations, setRecommendations] = useState([]);
    const [trendingGames, setTrendingGames] = useState([]);
    const [steamStatus, setSteamStatus] = useState(null);
    const [syncingSteam, setSyncingSteam] = useState(false);
    const [runningGameId, setRunningGameId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [settingsGame, setSettingsGame] = useState(null);
    const [isAddLocalOpen, setIsAddLocalOpen] = useState(false);
    const [installedSteamIds, setInstalledSteamIds] = useState(() => new Set());
    const [achievementsMap, setAchievementsMap] = useState({});

    const activeSettingsGame = useMemo(
        () =>
            userGames.find((g) => g.igdb_game_id === settingsGame?.igdb_game_id) ||
            settingsGame,
        [userGames, settingsGame]
    );

    const loadDashboard = async ({ silent = false } = {}) => {
        if (!silent) setLoading(true);
        try {
            if (user) {
                setTrendingGames([]);
                const [gamesRes, steamRes, recsRes] = await Promise.allSettled([
                    axios.get(ENDPOINTS.GAMES.USER_GAMES),
                    axios.get(ENDPOINTS.STEAM.STATUS),
                    axios.get(ENDPOINTS.GAMES.RECOMMENDATIONS, { params: { limit: 8 } }),
                ]);

                if (gamesRes.status === "fulfilled") {
                    const raw = Array.isArray(gamesRes.value.data)
                        ? gamesRes.value.data
                        : gamesRes.value.data?.games || [];
                    setUserGames(raw);
                }
                if (steamRes.status === "fulfilled") {
                    setSteamStatus(steamRes.value.data);
                }
                if (recsRes.status === "fulfilled") {
                    setRecommendations(recsRes.value.data?.games || []);
                }
                try {
                    const ids = await invoke("get_installed_steam_appids");
                    setInstalledSteamIds(new Set(ids.map(Number)));
                } catch {
                    setInstalledSteamIds(new Set());
                }
            } else {
                setUserGames([]);
                setRecommendations([]);
                setSteamStatus(null);
                setRunningGameId(null);

                const popRes = await axios.get(ENDPOINTS.GAMES.POPULAR, {
                    params: { limit: 10 },
                });
                setTrendingGames(popRes.data?.games || popRes.data || []);
            }
        } catch {
            // Silencioso
        } finally {
            if (!silent) setLoading(false);
        }
    };

    useEffect(() => {
        loadDashboard();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user]);

    useEffect(() => {
        const onLibraryUpdated = () => loadDashboard({ silent: true });
        window.addEventListener("stackd:library-updated", onLibraryUpdated);
        return () =>
            window.removeEventListener("stackd:library-updated", onLibraryUpdated);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user]);

    const steamPrompt = useSteamLinkPrompt({
        enabled: Boolean(user),
        onImported: () => loadDashboard(),
    });

    // Detectar si alguno de los juegos está abierto ahora mismo
    useEffect(() => {
        if (!user || !userGames.length) return;
        const checkRunning = async () => {
            try {
                const procs = await invoke("get_running_processes");
                const linkedMap = getAllLinkedExecutables();

                const active = userGames.find((g) => {
                    const linked = linkedMap[String(g.igdb_game_id)];
                    if (linked?.fileName) {
                        const targetExe = linked.fileName.toLowerCase();
                        const targetBase = targetExe.replace(/\.exe$/i, "");
                        const matchedByExe = procs.some((p) => {
                            const rawName = (p.name || p.exe_name || "").toLowerCase();
                            const normName = (p.normalized_name || "").toLowerCase();
                            return (
                                rawName === targetExe ||
                                rawName === targetBase ||
                                normName === targetBase
                            );
                        });
                        if (matchedByExe) return true;
                    }

                    const title = (g.name || g.game_details?.name || "").toLowerCase();
                    if (title.length < 3) return false;
                    return procs.some((p) => {
                        const pn = (p.normalized_name || "").toLowerCase();
                        return pn.length >= 3 && (title.includes(pn) || pn.includes(title));
                    });
                });

                setRunningGameId(active ? active.igdb_game_id : null);
            } catch {
                // Silencioso
            }
        };
        checkRunning();
        const timer = setInterval(checkRunning, 5000);
        return () => clearInterval(timer);
    }, [user, userGames]);

    const localRecentMap = useMemo(() => {
        try {
            return JSON.parse(localStorage.getItem("stackd_last_played") || "{}");
        } catch {
            return {};
        }
    }, [userGames, runningGameId]);

    // Filtrar y ordenar solo juegos jugados realmente (incluye Playing, Completed, etc.)
    const orderedGames = useMemo(() => {
        if (!userGames.length) return [];

        const getLastActivityTs = (g) => {
            const localTs = Number(localRecentMap[String(g.igdb_game_id)] || 0);
            const playedTs = g.last_played_at
                ? new Date(g.last_played_at).getTime()
                : 0;
            return Math.max(localTs, Number.isNaN(playedTs) ? 0 : playedTs);
        };

        return userGames
            .filter((g) => {
                if (g.igdb_game_id === runningGameId) return true;
                const playtime = getPlaytimeMinutes(g);
                const lastActivityTs = getLastActivityTs(g);
                return playtime > 0 || lastActivityTs > 0;
            })
            .sort((a, b) => {
                if (a.igdb_game_id === runningGameId) return -1;
                if (b.igdb_game_id === runningGameId) return 1;
                const diffTs = getLastActivityTs(b) - getLastActivityTs(a);
                if (diffTs !== 0) return diffTs;
                return getPlaytimeMinutes(b) - getPlaytimeMinutes(a);
            });
    }, [userGames, runningGameId, localRecentMap]);

    const continueCards = orderedGames.slice(0, 4);

    // Hidratar logros de Steam solo para las 4 tarjetas visibles en Continue Playing
    useEffect(() => {
        if (!user || !continueCards.length) return;

        const targets = continueCards
            .map((item) => {
                const igdbId = item.igdb_game_id;
                const isSteam = Boolean(
                    item.source === "steam" ||
                    item.steam_appid ||
                    item.game_details?.steam_appid
                );
                return { igdbId, isSteam };
            })
            .filter((t) => t.igdbId && t.isSteam && !(t.igdbId in achievementsMap));

        if (!targets.length) return;

        Promise.allSettled(
            targets.map(async ({ igdbId }) => {
                const res = await axios.get(ENDPOINTS.STEAM.GAME_ACHIEVEMENTS(igdbId));
                const { supported, summary } = res.data || {};
                return {
                    igdbId,
                    total: supported ? Number(summary?.total || 0) : 0,
                    unlocked: supported ? Number(summary?.unlocked || 0) : 0,
                };
            })
        ).then((results) => {
            const next = {};
            for (const r of results) {
                if (r.status === "fulfilled") {
                    next[r.value.igdbId] = {
                        total: r.value.total,
                        unlocked: r.value.unlocked,
                    };
                }
            }
            if (Object.keys(next).length > 0) {
                setAchievementsMap((prev) => ({ ...prev, ...next }));
            }
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user, continueCards]);

    const readyToPlayGames = useMemo(() => {
        if (!userGames.length) return [];
        const linkedMap = getAllLinkedExecutables();

        return userGames
            .filter((g) => {
                const appId = Number(
                    g.steam_appid || g.game_details?.steam_appid || 0
                );
                const hasLocalExe = Boolean(
                    linkedMap[String(g.igdb_game_id)]?.exePath
                );
                const isSteamInstalled = appId > 0 && installedSteamIds.has(appId);
                return hasLocalExe || isSteamInstalled;
            })
            .sort((a, b) => {
                if (a.igdb_game_id === runningGameId) return -1;
                if (b.igdb_game_id === runningGameId) return 1;
                return getPlaytimeMinutes(b) - getPlaytimeMinutes(a);
            });
    }, [userGames, installedSteamIds, runningGameId, isAddLocalOpen]);

    const isGameRunning = (gameItem) => {
        if (!gameItem || !runningGameId) return false;
        return gameItem.igdb_game_id === runningGameId;
    };

    const autoPromoteToPlaying = (gameItem) => {
        if (!gameItem || !["backlog", "wishlist"].includes(gameItem.status)) return;
        const gameId = gameItem.igdb_game_id;

        setUserGames((prev) =>
            prev.map((item) =>
                item.igdb_game_id === gameId ? { ...item, status: "playing" } : item
            )
        );

        axios
            .put(ENDPOINTS.GAMES.UPDATE(gameId), {
                status: "playing",
                rating: gameItem.rating ?? null,
            })
            .then(() => {
                window.dispatchEvent(new Event("stackd:library-updated"));
            })
            .catch(() => { });
    };

    const handleLaunchGame = async (gameItem) => {
        const details = gameItem.game_details || gameItem;
        const gameTitle = details.name || gameItem.name || "";
        const appId = gameItem.steam_appid || details.steam_appid;
        const slug = details.slug || gameItem.slug || gameItem.igdb_game_id;

        if (isGameRunning(gameItem)) {
            toast("This game is already running");
            return;
        }

        try {
            const procs = await invoke("get_running_processes");
            const titleLower = gameTitle.toLowerCase();
            const alreadyOpen =
                titleLower.length >= 3 &&
                procs.some((p) => {
                    const pn = p.normalized_name.toLowerCase();
                    return (
                        pn.length >= 3 &&
                        (titleLower.includes(pn) || pn.includes(titleLower))
                    );
                });

            if (alreadyOpen) {
                setRunningGameId(gameItem.igdb_game_id);
                autoPromoteToPlaying(gameItem);
                toast("This game is already running");
                return;
            }
        } catch {
            // Continuar si el comando no responde
        }

        const linkedExe = getLinkedExecutable(gameItem.igdb_game_id);
        if (linkedExe?.exePath) {
            try {
                await invoke("launch_local_executable", { exePath: linkedExe.exePath });
                setRunningGameId(gameItem.igdb_game_id);
                autoPromoteToPlaying(gameItem);
                toast.success(`Launching ${gameTitle}...`);
            } catch (err) {
                toast.error(typeof err === "string" ? err : "Failed to launch game");
            }
            return;
        }

        if (appId) {
            autoPromoteToPlaying(gameItem);
            window.location.href = `steam://rungameid/${appId}`;
            toast.success(`Launching ${gameTitle} on Steam...`);
            return;
        }
        navigate(`/game/${slug}`);
    };

    const handleInstallSteamGame = (gameItem) => {
        const details = gameItem.game_details || gameItem;
        const gameTitle = details.name || gameItem.name || "game";
        const appId = Number(gameItem.steam_appid || details.steam_appid || 0);

        if (appId > 0) {
            window.location.href = `steam://install/${appId}`;
            toast.success(`Opening Steam installer for ${gameTitle}...`);
        }
    };

    const handleQuickSync = async () => {
        if (syncingSteam) return;
        setSyncingSteam(true);
        try {
            const res = await axios.post(ENDPOINTS.STEAM.SYNC);
            toast.success(res.data?.message || "Steam library synced");
            setAchievementsMap({});
            await loadDashboard();
        } catch (err) {
            toast.error(err.response?.data?.error || "Failed to sync Steam library");
        } finally {
            setSyncingSteam(false);
        }
    };

    if (loading) {
        return (
            <div className="mx-auto max-w-7xl animate-pulse space-y-6 px-6 py-8">
                <div className="h-14 rounded-2xl bg-surface-card" />
                <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                    <div className="h-56 rounded-2xl bg-surface-card" />
                    <div className="h-56 rounded-2xl bg-surface-card" />
                    <div className="h-56 rounded-2xl bg-surface-card" />
                    <div className="h-56 rounded-2xl bg-surface-card" />
                </div>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
                    {Array.from({ length: 6 }).map((_, i) => (
                        <div key={i} className="aspect-[3/4] rounded-xl bg-surface-card" />
                    ))}
                </div>
            </div>
        );
    }

    // Vista de inicio para invitado
    if (!user) {
        return (
            <div className="mx-auto max-w-7xl space-y-8 px-6 py-8">
                <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-gradient-to-r from-surface-card via-surface-elevated to-surface-card p-8 md:flex-row md:items-center">
                    <div className="max-w-xl space-y-3">
                        <div className="flex items-center gap-2.5">
                            <img src={isotipo} alt="Stackd" className="h-7 w-7" />
                            <img src={logoStackd} alt="STACKD" className="h-5 w-auto" />
                        </div>
                        <h1 className="text-3xl font-extrabold tracking-tight text-ink-primary">
                            Your library, sessions, and reviews in one place.
                        </h1>
                        <p className="text-sm text-ink-secondary">
                            Sign in to sync your Steam account, track your sessions in real
                            time, and get tailored game recommendations.
                        </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                        <button
                            onClick={() => navigate("/login")}
                            className="flex cursor-pointer items-center gap-2 rounded-xl bg-action px-5 py-2.5 text-sm font-bold text-action-ink transition-colors hover:bg-action-hover active:bg-action-active focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                        >
                            <LogIn className="h-4 w-4" />
                            Sign In
                        </button>
                        <button
                            onClick={() => navigate("/explore")}
                            className="flex cursor-pointer items-center gap-2 rounded-xl bg-surface-card px-4 py-2.5 text-sm font-semibold text-ink-primary transition-colors hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                        >
                            <Compass className="h-4 w-4 text-status-success" />
                            Explore Catalog
                        </button>
                    </div>
                </div>

                <section>
                    <div className="mb-4 flex items-center justify-between">
                        <h2 className="text-lg font-bold text-ink-primary">
                            Popular Right Now
                        </h2>
                        <Link
                            to="/explore"
                            className="flex items-center gap-1 rounded-sm text-xs font-semibold text-action transition-colors hover:text-action-hover hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                        >
                            Browse full catalog
                        </Link>
                    </div>
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-5">
                        {trendingGames.slice(0, 10).map((g) => (
                            <div
                                key={g.id}
                                onClick={() => navigate(`/game/${g.slug || g.id}`)}
                                className="group cursor-pointer"
                            >
                                <div className="aspect-[3/4] overflow-hidden rounded-xl bg-surface-card">
                                    <img
                                        src={getGameCover(g)}
                                        alt={g.name}
                                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                                    />
                                </div>
                                <p className="mt-2 truncate text-xs font-semibold text-ink-secondary transition-colors group-hover:text-ink-primary">
                                    {g.name}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-7xl space-y-8 px-6 py-7">
            {/* 1 · Banner recordatorio de Steam / Sincronización */}
            {steamStatus && !steamStatus.linked ? (
                <SteamLinkBanner prompt={steamPrompt} />
            ) : steamStatus?.linked ? (
                <div className="flex flex-wrap items-center justify-between shadow-md shadow-black/30 gap-3 rounded-2xl bg-surface-card px-4 py-3">
                    <div className="flex items-center gap-3">
                        <div className="grid h-8 w-8 place-items-center rounded-lg bg-[#00adee]/15 text-[#00adee]">
                            <SteamIcon className="h-4 w-4 fill-current" />
                        </div>
                        <div>
                            <p className="text-xs font-semibold text-ink-primary">
                                Connected as{" "}
                                <span className="text-[#00adee]">
                                    {steamStatus.persona_name || "Steam"}
                                </span>
                            </p>
                            <p className="text-[11px] text-ink-secondary">
                                {steamStatus.last_sync_at
                                    ? `Last synced: ${new Date(
                                        steamStatus.last_sync_at
                                    ).toLocaleDateString()}`
                                    : "Ready to sync your library"}
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={handleQuickSync}
                        disabled={syncingSteam}
                        className="flex cursor-pointer items-center gap-2 rounded-xl bg-surface-elevated px-3.5 py-1.5 text-xs font-semibold text-ink-primary transition-colors hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <RefreshCw
                            className={`h-3.5 w-3.5 text-status-success ${syncingSteam ? "animate-spin" : ""
                                }`}
                        />
                        {syncingSteam ? "Syncing..." : "Sync Steam"}
                    </button>
                </div>
            ) : null}

            {/* 2 · Continue Playing (4 tarjetas compactas en grid 2x2) */}
            {continueCards.length > 0 ? (
                <section>
                    <div className="mb-4 flex items-center justify-between">
                        <h2 className="text-xl font-extrabold tracking-tight text-ink-primary">
                            Continue Playing
                        </h2>
                        <Link
                            to={`/profile/${user.username}/games`}
                            className="rounded-sm text-xs font-semibold text-action transition-colors hover:text-action-hover hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                        >
                            View full library ({userGames.length})
                        </Link>
                    </div>

                    <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                        {continueCards.map((item) => {
                            const details = item.game_details || item;
                            const appId = Number(
                                item.steam_appid || details.steam_appid || 0
                            );
                            const isSteamInstalled =
                                appId > 0 && installedSteamIds.has(appId);
                            const lastPlayedValue =
                                localRecentMap[String(item.igdb_game_id)] || item.last_played_at;
                            const linkedExe = getLinkedExecutable(item.igdb_game_id);
                            const cachedAch = achievementsMap[item.igdb_game_id];
                            const enrichedItem = cachedAch
                                ? {
                                    ...item,
                                    achievements_total: cachedAch.total,
                                    achievements_unlocked: cachedAch.unlocked,
                                }
                                : item;

                            return (
                                <ContinuePlayingCard
                                    key={item.id || item.igdb_game_id}
                                    item={enrichedItem}
                                    isRunning={isGameRunning(item)}
                                    isSteamInstalled={isSteamInstalled}
                                    lastPlayedValue={lastPlayedValue}
                                    linkedExe={linkedExe}
                                    onPlay={handleLaunchGame}
                                    onInstall={handleInstallSteamGame}
                                    onOpenSettings={setSettingsGame}
                                />
                            );
                        })}
                    </div>
                </section>
            ) : (
                <div className="space-y-3 rounded-2xl border border-dashed border-line bg-surface-card p-8 text-center">
                    <Gamepad2 className="mx-auto h-10 w-10 text-ink-muted" />
                    <h2 className="text-lg font-bold text-ink-primary">
                        {userGames.length > 0
                            ? "No recently played games yet"
                            : "Your library is empty"}
                    </h2>
                    <p className="mx-auto max-w-md text-xs text-ink-secondary">
                        {userGames.length > 0
                            ? "Launch any game from your PC or sync your Steam playtime to see your recent sessions here."
                            : "Import your Steam library or browse the catalog to start tracking your games."}
                    </p>
                    <button
                        onClick={() =>
                            navigate(
                                userGames.length > 0
                                    ? `/profile/${user.username}/games`
                                    : "/explore"
                            )
                        }
                        className="cursor-pointer rounded-xl bg-action px-4 py-2 text-xs font-bold text-action-ink transition-colors hover:bg-action-hover active:bg-action-active focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                    >
                        {userGames.length > 0 ? "Go to Library" : "Explore Games"}
                    </button>
                </div>
            )}

            {/* 3 · Ready to Play */}
            <section>
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                        <h2 className="text-base font-bold text-ink-primary">
                            Ready to Play
                        </h2>
                        <span className="rounded-full bg-status-success/15 px-2.5 py-0.5 text-xs font-semibold tabular-nums text-status-success">
                            {readyToPlayGames.length}
                        </span>
                        <span className="hidden text-xs text-ink-secondary sm:inline">
                            · Installed on this PC
                        </span>
                    </div>

                    {readyToPlayGames.length > 0 && (
                        <button
                            type="button"
                            onClick={() => setIsAddLocalOpen(true)}
                            className="flex cursor-pointer items-center gap-1.5 rounded-xl bg-surface-card px-3 py-1.5 text-xs font-semibold text-ink-primary transition-colors hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                        >
                            <Plus className="h-3.5 w-3.5 text-selection" />
                            Add local game
                        </button>
                    )}
                </div>

                {readyToPlayGames.length > 0 ? (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {readyToPlayGames.map((item) => {
                            const details = item.game_details || item;
                            const appId = Number(
                                item.steam_appid || details.steam_appid || 0
                            );
                            const isSteamInstalled =
                                appId > 0 && installedSteamIds.has(appId);

                            return (
                                <ReadyToPlayCard
                                    key={item.id || item.igdb_game_id}
                                    gameItem={item}
                                    isSteamInstalled={isSteamInstalled}
                                    isRunning={isGameRunning(item)}
                                    onPlay={handleLaunchGame}
                                    onOpenSettings={setSettingsGame}
                                />
                            );
                        })}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-dashed border-line bg-surface-card px-5 py-4 sm:flex-row">
                        <p className="text-xs text-ink-secondary">
                            No installed Steam games or linked local executables detected on
                            this PC yet.
                        </p>
                        <button
                            type="button"
                            onClick={() => setIsAddLocalOpen(true)}
                            className="flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-action px-3.5 py-2 text-xs font-bold text-action-ink transition-colors hover:bg-action-hover active:bg-action-active focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                        >
                            <Plus className="h-3.5 w-3.5" />
                            Add local game
                        </button>
                    </div>
                )}
            </section>

            {/* 4 · Recomendados para ti */}
            {recommendations.length > 0 && (
                <section>
                    <div className="mb-4 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <h2 className="text-base font-bold text-ink-primary">
                                Recommended For You
                            </h2>
                        </div>
                        <Link
                            to="/recommendations"
                            className="rounded-sm text-xs font-semibold text-action transition-colors hover:text-action-hover hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                        >
                            See more
                        </Link>
                    </div>

                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 md:grid-cols-6">
                        {recommendations.slice(0, 6).map((rec) => (
                            <div
                                key={rec.id}
                                onClick={() => navigate(`/game/${rec.slug || rec.id}`)}
                                className="group cursor-pointer"
                            >
                                <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-surface-card transition">
                                    <img
                                        src={getGameCover(rec)}
                                        alt={rec.name}
                                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                                    />
                                    {rec.match_percent && (
                                        <span className="absolute bottom-2 left-2 rounded border border-selection-border bg-surface-deep/90 px-1.5 py-0.5 text-[10px] font-extrabold text-selection">
                                            {rec.match_percent}%
                                        </span>
                                    )}
                                </div>
                                <p className="mt-2 truncate text-xs font-semibold text-ink-secondary transition-colors group-hover:text-ink-primary">
                                    {rec.name}
                                </p>
                                {rec.reasons?.[0] && (
                                    <p className="truncate text-[10px] text-ink-muted">
                                        {rec.reasons[0]}
                                    </p>
                                )}
                            </div>
                        ))}
                    </div>
                </section>
            )}

            <SteamImportModal
                isOpen={steamPrompt.importModalOpen}
                onClose={steamPrompt.closeImport}
                onImported={steamPrompt.handleImported}
            />
            <GameSettingsModal
                isOpen={Boolean(settingsGame)}
                onClose={() => setSettingsGame(null)}
                gameItem={activeSettingsGame}
                onUpdated={() => loadDashboard({ silent: true })}
            />
            <AddLocalGameModal
                isOpen={isAddLocalOpen}
                onClose={() => setIsAddLocalOpen(false)}
                userGames={userGames}
                installedSteamIds={installedSteamIds}
                onAdded={() => loadDashboard({ silent: true })}
            />
        </div>
    );
}