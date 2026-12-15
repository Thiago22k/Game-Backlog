import { useEffect, useRef, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { invoke } from "@tauri-apps/api/core";
import {
    getAllLinkedExecutables,
    hydrateLinkedExecutables,
} from "../../utils/localExecutables";
import {
    syncDesktopPreferencesToRust,
    updateTrayStatus,
} from "../../utils/desktopPreferences";
import {
    Library,
    Compass,
    Astroid,
    Bell,
    Search,
    Gamepad2,
    ChevronsUpDown,
    User,
    BarChart3,
    Heart,
    Settings,
    Shield,
    LogOut,
    LogIn,
    Home,
    PanelLeftClose,
    PanelLeftOpen,
    PlayingCardsFan,
    Menu,
    X,
} from "lucide-react";
import axios from "../../api/axios";
import { ENDPOINTS } from "../../utils/constants";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";
import { useNotifications } from "../../hooks/useNotifications";
import { getAvatarUrl } from "../../utils/avatar";
import SearchModal from "./SearchModal";
import logoStackd from "../../assets/logotipo.svg";
import isotipo from "../../assets/isotipo.svg";

function recordLocalLastPlayed(igdbGameId) {
    if (!igdbGameId) return;
    try {
        const raw = localStorage.getItem("stackd_last_played");
        const map = raw ? JSON.parse(raw) : {};
        map[String(igdbGameId)] = Date.now();
        localStorage.setItem("stackd_last_played", JSON.stringify(map));
    } catch {
        // Silencioso
    }
}

function formatSessionMinutes(startMs) {
    if (!startMs) return "En curso";
    const mins = Math.max(0, Math.floor((Date.now() - startMs) / 60000));
    if (mins < 60) return `${mins}m`;
    return `${Math.floor(mins / 60)}h ${String(mins % 60).padStart(2, "0")}m`;
}

export default function DesktopShell() {
    const { user, logout } = useAuth();
    const { unreadCount = 0 } = useNotifications?.() || {};
    const navigate = useNavigate();

    const [collapsed, setCollapsed] = useState(
        () => localStorage.getItem("stackd_sidebar_collapsed") === "true"
    );
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const [isSearchOpen, setIsSearchOpen] = useState(false);

    const [libraryGames, setLibraryGames] = useState([]);
    const [detectedGame, setDetectedGame] = useState(null);
    const [sessionStart, setSessionStart] = useState(null);
    const [, setTick] = useState(0);

    const userMenuRef = useRef(null);
    const activeSessionRef = useRef(null); // { game, startMs, lastSavedMs }
    const missedScansRef = useRef(0);

    // Cargar y mantener sincronizada la biblioteca en DesktopShell
    const fetchShellLibrary = () => {
        if (!user) return;
        axios
            .get(ENDPOINTS.GAMES.USER_GAMES)
            .then((res) => {
                const list = Array.isArray(res.data) ? res.data : res.data?.games || [];
                setLibraryGames(list);
                // Si hay un juego activo en sesión, actualizar también su objeto/status en activeSessionRef
                if (activeSessionRef.current) {
                    const updated = list.find(
                        (g) => g.igdb_game_id === activeSessionRef.current.game.igdb_game_id
                    );
                    if (updated) {
                        activeSessionRef.current.game = updated;
                    }
                }
            })
            .catch(() => { });
    };

    useEffect(() => {
        syncDesktopPreferencesToRust();
        hydrateLinkedExecutables();
    }, []);

    useEffect(() => {
        fetchShellLibrary();
        window.addEventListener("stackd:library-updated", fetchShellLibrary);
        return () => window.removeEventListener("stackd:library-updated", fetchShellLibrary);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user]);

    const toggleCollapse = () => {
        setCollapsed((prev) => {
            const next = !prev;
            localStorage.setItem("stackd_sidebar_collapsed", String(next));
            return next;
        });
        setUserMenuOpen(false);
    };

    // Atajos de teclado (Ctrl+K y Escape) y cierre del menú de usuario
    useEffect(() => {
        const onKeyDown = (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
                e.preventDefault();
                setIsSearchOpen((prev) => !prev);
            }
            if (e.key === "Escape") {
                setUserMenuOpen(false);
                setDrawerOpen(false);
            }
        };
        const onMouseDown = (e) => {
            if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
                setUserMenuOpen(false);
            }
        };
        window.addEventListener("keydown", onKeyDown);
        document.addEventListener("mousedown", onMouseDown);
        return () => {
            window.removeEventListener("keydown", onKeyDown);
            document.removeEventListener("mousedown", onMouseDown);
        };
    }, []);

    useEffect(() => {
        if (!libraryGames.length) return;

        const AUTO_PLAYING_STATUSES = new Set(["backlog", "wishlist"]);
        const CHECKPOINT_MINUTES = 5;

        const promoteDetectedGameToPlaying = (game) => {
            if (!game || !AUTO_PLAYING_STATUSES.has(game.status)) return;
            const gameId = game.igdb_game_id;
            const gameName = game.name || game.game_details?.name || "Game";

            if (activeSessionRef.current?.game.igdb_game_id === gameId) {
                activeSessionRef.current.game = {
                    ...activeSessionRef.current.game,
                    status: "playing",
                };
            }

            setLibraryGames((prev) =>
                prev.map((item) =>
                    item.igdb_game_id === gameId ? { ...item, status: "playing" } : item
                )
            );

            axios
                .put(ENDPOINTS.GAMES.UPDATE(gameId), {
                    status: "playing",
                    rating: game.rating ?? null,
                })
                .then(() => {
                    window.dispatchEvent(new Event("stackd:library-updated"));
                    toast.success(`${gameName} moved to Playing`, {
                        id: `auto-playing-${gameId}`,
                    });
                })
                .catch(() => { });
        };

        const formatMinutesLabel = (totalMins) => {
            if (totalMins < 60) return `${totalMins}m`;
            const hrs = Math.floor(totalMins / 60);
            const mins = totalMins % 60;
            return mins > 0 ? `${hrs}h ${mins}m` : `${hrs}h`;
        };

        const persistSessionMinutes = async (
            game,
            minutesToSave,
            { isFinal = false, totalSessionMinutes = minutesToSave } = {}
        ) => {
            if (!game || minutesToSave < 1) return false;
            const gameId = game.igdb_game_id;
            const linked = getAllLinkedExecutables()[String(gameId)];

            const canLog = linked?.verified !== false;
            if (!canLog) return false;

            try {
                const res = await axios.post(ENDPOINTS.GAMES.LOG_SESSION(gameId), {
                    minutes: minutesToSave,
                });

                if (activeSessionRef.current?.game?.igdb_game_id === gameId) {
                    activeSessionRef.current.savedMinutes =
                        (activeSessionRef.current.savedMinutes || 0) + minutesToSave;
                }

                if (isFinal) {
                    const label = formatMinutesLabel(totalSessionMinutes);
                    toast.success(
                        `Saved ${label} session for ${game.name || game.game_details?.name || "game"}`,
                        { id: `session-saved-${gameId}` }
                    );
                }

                const unlocked = res.data?.newly_unlocked || [];
                if (isFinal) {
                    unlocked.forEach((badge) => {
                        toast.success(`Badge unlocked: ${badge.name}!`, {
                            id: `badge-unlocked-${badge.slug}`,
                            duration: 5000,
                        });
                    });
                } else if (
                    unlocked.length > 0 &&
                    activeSessionRef.current?.game?.igdb_game_id === gameId
                ) {
                    const existing = activeSessionRef.current.pendingBadges || [];
                    activeSessionRef.current.pendingBadges = [...existing, ...unlocked];
                }

                return true;
            } catch (err) {
                console.error("Error logging session:", err?.response?.data || err);
                if (isFinal) {
                    toast.error(
                        `Session sync failed: ${err?.response?.data?.error || err.message || "Network error"}`,
                        { id: `session-err-${gameId}` }
                    );
                }
                return false;
            }
        };

        const handleSessionEnded = async (sessionSnapshot) => {
            if (!sessionSnapshot?.game || !sessionSnapshot?.lastSavedMs) return;
            const now = Date.now();
            const remainingMinutes = Math.floor((now - sessionSnapshot.lastSavedMs) / 60000);
            const totalSessionMinutes = Math.max(
                remainingMinutes,
                Math.floor((now - sessionSnapshot.startMs) / 60000)
            );

            recordLocalLastPlayed(sessionSnapshot.game.igdb_game_id);

            let loggedRemaining = false;
            if (remainingMinutes >= 1) {
                loggedRemaining = await persistSessionMinutes(sessionSnapshot.game, remainingMinutes, {
                    isFinal: true,
                    totalSessionMinutes,
                });
            } else if (totalSessionMinutes >= 1) {
                // Todos los minutos ya se guardaron en el último checkpoint exacto (ej. 15m, 20m)
                const label = formatMinutesLabel(totalSessionMinutes);
                toast.success(
                    `Saved ${label} session for ${sessionSnapshot.game.name || sessionSnapshot.game.game_details?.name || "game"}`,
                    { id: `session-saved-${sessionSnapshot.game.igdb_game_id}` }
                );
            }

            const pendingBadges = sessionSnapshot.pendingBadges || [];
            if (pendingBadges.length > 0) {
                const seen = new Set();
                pendingBadges.forEach((badge) => {
                    if (!badge?.slug || seen.has(badge.slug)) return;
                    seen.add(badge.slug);
                    toast.success(`Badge unlocked: ${badge.name}!`, {
                        id: `badge-unlocked-${badge.slug}`,
                        duration: 5000,
                    });
                });
            }

            const totalSavedMinutes =
                (sessionSnapshot.savedMinutes || 0) + (loggedRemaining ? remainingMinutes : 0);
            if (totalSavedMinutes > 0) {
                const nowIso = new Date().toISOString();
                const gameId = sessionSnapshot.game.igdb_game_id;
                setLibraryGames((prev) =>
                    prev.map((item) =>
                        item.igdb_game_id === gameId
                            ? {
                                ...item,
                                playtime_minutes:
                                    Number(item.playtime_minutes || 0) + totalSavedMinutes,
                                last_played_at: nowIso,
                            }
                            : item
                    )
                );
            }
            window.dispatchEvent(new Event("stackd:library-updated"));
        };

        const scan = async () => {
            try {
                const procs = await invoke("get_running_processes");
                const linkedMap = getAllLinkedExecutables();

                const match = libraryGames.find((g) => {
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

                const current = activeSessionRef.current;

                if (match && (!current || current.game.igdb_game_id !== match.igdb_game_id)) {
                    missedScansRef.current = 0;
                    if (current) {
                        handleSessionEnded(current);
                    }
                    const now = Date.now();
                    activeSessionRef.current = {
                        game: match,
                        startMs: now,
                        lastSavedMs: now,
                    };
                    setDetectedGame(match);
                    setSessionStart(now);
                    recordLocalLastPlayed(match.igdb_game_id);
                    promoteDetectedGameToPlaying(match);
                    window.dispatchEvent(new Event("stackd:library-updated"));
                    const title = match.name || match.game_details?.name || "a game";
                    updateTrayStatus(`Playing ${title}`);
                } else if (match && current && current.game.igdb_game_id === match.igdb_game_id) {
                    missedScansRef.current = 0;
                    // Checkpoint periódico cada 5 minutos para no perder sesiones largas
                    const unsavedMins = Math.floor((Date.now() - current.lastSavedMs) / 60000);
                    if (unsavedMins >= CHECKPOINT_MINUTES) {
                        current.lastSavedMs += unsavedMins * 60000;
                        persistSessionMinutes(current.game, unsavedMins, { isFinal: false });
                    }
                } else if (!match && current) {
                    missedScansRef.current += 1;
                    if (missedScansRef.current >= 2) {
                        missedScansRef.current = 0;
                        activeSessionRef.current = null;
                        setDetectedGame(null);
                        setSessionStart(null);
                        handleSessionEnded(current);
                        updateTrayStatus("Session tracker active");
                    }
                }
            } catch {
                // Silencioso
            }
        };

        scan();
        const scanTimer = setInterval(scan, 5000);
        const uiTimer = setInterval(() => setTick((t) => t + 1), 60000);
        return () => {
            clearInterval(scanTimer);
            clearInterval(uiTimer);
        };
    }, [libraryGames]);

    const username = user?.username;

    const navItems = [
        { id: "home", to: "/", label: "Home", icon: Home, end: true },
        ...(username
            ? [
                {
                    id: "library",
                    to: `/profile/${username}/games`,
                    label: "Library",
                    icon: Library,
                    count: libraryGames.length || null,
                },
            ]
            : []),
        { id: "explore", to: "/explore", label: "Explore", icon: Compass },
        {
            id: "recommendations",
            to: "/recommendations",
            label: "Recommendations",
            icon: Astroid,
        },
        {
            id: "collections",
            to: "/collections",
            label: "Collections",
            icon: PlayingCardsFan,
        },
    ];

    const isAdmin = user?.role === "admin";

    const userMenuLinks = username
        ? [
            { to: `/profile/${username}`, label: "My profile", icon: User },
            {
                to: `/profile/${username}/stats`,
                label: "Stats",
                icon: BarChart3,
            },
            { to: `/profile/${username}/likes`, label: "Likes", icon: Heart },
            ...(isAdmin ? [{ to: "/admin", label: "Admin", icon: Shield }] : []),
            { to: "/settings", label: "Settings", icon: Settings },
        ]
        : [
            ...(isAdmin ? [{ to: "/admin", label: "Admin", icon: Shield }] : []),
            { to: "/settings", label: "Settings", icon: Settings },
        ];

    const handleLogout = async () => {
        setUserMenuOpen(false);
        await logout();
        navigate("/login");
    };

    return (
        <div className="flex h-screen w-screen overflow-hidden bg-surface-canvas text-ink-primary">
            {/* Botón drawer en ventanas estrechas */}
            <button
                onClick={() => setDrawerOpen(true)}
                aria-label="Open menu"
                className="fixed left-3 top-3 z-30 grid h-11 w-11 cursor-pointer place-items-center rounded-xl border border-line bg-surface-deep text-ink-primary shadow-lg shadow-black/40 transition-colors hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus lg:hidden"
            >
                <Menu className="h-5 w-5" />
            </button>

            {/* Scrim móvil */}
            <div
                onClick={() => setDrawerOpen(false)}
                className={`fixed inset-0 z-40 bg-black/60 backdrop-blur-sm transition-opacity lg:hidden ${drawerOpen ? "opacity-100" : "pointer-events-none opacity-0"
                    }`}
            />

            {/* Sidebar única */}
            <aside
                data-c={collapsed}
                aria-label="Navegación principal"
                className={`group fixed inset-y-0 left-0 z-50 flex shrink-0 flex-col border-r border-line-subtle bg-surface-deep transition-[transform,width] duration-200 lg:static lg:translate-x-0 ${drawerOpen ? "translate-x-0" : "-translate-x-full"
                    } ${collapsed ? "w-[76px]" : "w-[268px]"}`}
            >
                {/* 1 · Marca + notificaciones */}
                <div
                    className={`flex h-[72px] shrink-0 items-center ${collapsed ? "justify-center px-0" : "justify-between px-5"
                        }`}
                >
                    <div
                        onClick={() =>
                            navigate(username ? `/profile/${username}/games` : "/explore")
                        }
                        className="flex cursor-pointer items-center gap-2.5 rounded-lg"
                    >
                        <img src={isotipo} alt="Stackd" className="h-8 w-8 shrink-0" />
                        {!collapsed && (
                            <img src={logoStackd} alt="STACKD" className="h-5 w-auto" />
                        )}
                    </div>

                    {!collapsed && (
                        <div className="flex items-center gap-1">
                            <button
                                onClick={() => navigate("/notifications")}
                                aria-label={
                                    unreadCount > 0
                                        ? `Notifications, ${unreadCount} unread`
                                        : "Notifications"
                                }
                                className="relative grid h-10 w-10 cursor-pointer place-items-center rounded-xl text-ink-secondary transition-colors hover:bg-surface-hover hover:text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                            >
                                <Bell className="h-5 w-5" />
                                {unreadCount > 0 && (
                                    <span
                                        aria-hidden="true"
                                        className="absolute right-1.5 top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-selection px-1 text-[10px] font-bold text-selection-ink ring-2 ring-surface-deep"
                                    >
                                        {unreadCount > 9 ? "9+" : unreadCount}
                                    </span>
                                )}
                            </button>

                            <button
                                onClick={() => setDrawerOpen(false)}
                                aria-label="Close menu"
                                className="grid h-10 w-10 cursor-pointer place-items-center rounded-xl text-ink-secondary transition-colors hover:bg-surface-hover hover:text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus lg:hidden"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>
                    )}
                </div>

                {/* 2 · Buscador global IGDB */}
                <div className={collapsed ? "px-3 pb-2" : "px-4 pb-2"}>
                    <button
                        onClick={() => setIsSearchOpen(true)}
                        aria-label="Search (Ctrl+K)"
                        title="Search games (Ctrl+K)"
                        className={`flex h-11 w-full cursor-pointer items-center gap-3 rounded-xl bg-surface-card text-sm text-ink-secondary transition-colors hover:bg-surface-hover hover:text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus ${collapsed ? "justify-center px-0" : "px-3.5"
                            }`}
                    >
                        <Search className="h-[18px] w-[18px] shrink-0 text-selection" />
                        {!collapsed && (
                            <>
                                <span className="flex-1 text-left">Search…</span>
                                <kbd className="rounded-md bg-surface-elevated px-1.5 py-0.5 font-sans text-[11px] font-medium text-ink-muted">
                                    Ctrl K
                                </kbd>
                            </>
                        )}
                    </button>
                </div>

                {/* 3 · Navegación */}
                <nav
                    className={`custom-scrollbar flex-1 overflow-y-auto py-3 ${collapsed ? "px-3" : "px-4"
                        }`}
                >
                    {!collapsed && (
                        <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                            Main
                        </p>
                    )}
                    <ul className="space-y-1">
                        {navItems.map(({ id, to, label, icon: Icon, count, end }) => (
                            <li key={id}>
                                <NavLink
                                    to={to}
                                    end={end}
                                    onClick={() => setDrawerOpen(false)}
                                    title={collapsed ? label : undefined}
                                    className={({ isActive }) =>
                                        `flex h-11 items-center gap-3 rounded-xl text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus ${collapsed ? "justify-center px-0" : "px-3"
                                        } ${isActive
                                            ? "bg-selection font-semibold text-selection-ink"
                                            : "text-ink-secondary hover:bg-surface-hover hover:text-ink-primary"
                                        }`
                                    }
                                >
                                    {({ isActive }) => (
                                        <>
                                            <Icon className="h-5 w-5 shrink-0" />
                                            <span className={collapsed ? "sr-only" : ""}>{label}</span>
                                            {!collapsed && count != null && (
                                                <span
                                                    className={`ml-auto rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums ${isActive
                                                        ? "bg-selection-ink/15 text-selection-ink"
                                                        : "bg-surface-elevated text-ink-secondary"
                                                        }`}
                                                >
                                                    {count}
                                                </span>
                                            )}
                                        </>
                                    )}
                                </NavLink>
                            </li>
                        ))}
                    </ul>
                </nav>

                {/* 4 · Juego en vivo (condicional) */}
                {detectedGame && (
                    <div className={collapsed ? "px-3 pb-3" : "px-4 pb-3"}>
                        <div
                            onClick={() =>
                                navigate(
                                    `/game/${detectedGame.slug ||
                                    detectedGame.game_details?.slug ||
                                    detectedGame.igdb_game_id
                                    }`
                                )
                            }
                            role="status"
                            title={`Playing now: ${detectedGame.name || detectedGame.game_details?.name
                                }`}
                            className={`flex cursor-pointer items-center gap-3 rounded-2xl border border-status-success/25 bg-surface-elevated transition hover:border-status-success/50 ${collapsed ? "justify-center p-1.5" : "p-2.5"
                                }`}
                        >
                            <span className="relative shrink-0">
                                <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-status-success/25 to-status-info/25">
                                    <Gamepad2 className="h-5 w-5 text-status-success" />
                                </span>
                                {collapsed && (
                                    <span
                                        aria-hidden="true"
                                        className="absolute -right-1 -top-1 block h-3 w-3 rounded-full bg-status-success ring-2 ring-surface-deep"
                                    />
                                )}
                            </span>

                            {!collapsed && (
                                <span className="min-w-0 flex-1">
                                    <span className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-status-success">
                                        <span className="stackd-eq flex h-3 items-end gap-[2px]">
                                            <i />
                                            <i />
                                            <i />
                                        </span>
                                        <span>Jugando ahora</span>
                                    </span>
                                    <span className="block truncate text-sm font-semibold text-ink-primary">
                                        {detectedGame.name || detectedGame.game_details?.name}
                                    </span>
                                    <span className="block text-xs tabular-nums text-ink-secondary">
                                        Sesión · {formatSessionMinutes(sessionStart)}
                                    </span>
                                </span>
                            )}
                        </div>
                    </div>
                )}

                {/* 5 · Usuario / Invitado + contraer */}
                <div
                    ref={userMenuRef}
                    className="relative border-t border-line-subtle p-3"
                >
                    {user ? (
                        <>
                            <button
                                onClick={() => setUserMenuOpen((prev) => !prev)}
                                aria-haspopup="menu"
                                aria-expanded={userMenuOpen}
                                className={`flex w-full cursor-pointer items-center gap-3 rounded-xl p-2 text-left transition-colors hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus ${userMenuOpen ? "bg-surface-hover" : ""
                                    } ${collapsed ? "justify-center" : ""}`}
                            >
                                <img
                                    src={getAvatarUrl(user, { animated: false })}
                                    alt={user.username}
                                    className="h-10 w-10 shrink-0 rounded-full bg-surface-card object-cover"
                                />
                                {!collapsed && (
                                    <>
                                        <span className="min-w-0 flex-1">
                                            <span className="block truncate text-sm font-semibold text-ink-primary">
                                                {user.username}
                                            </span>
                                            <span className="block truncate text-xs text-ink-secondary">
                                                @{user.username}
                                            </span>
                                        </span>
                                        <ChevronsUpDown className="h-4 w-4 shrink-0 text-ink-secondary" />
                                    </>
                                )}
                            </button>

                            {userMenuOpen && (
                                <div
                                    role="menu"
                                    className={`absolute z-20 rounded-2xl bg-surface-elevated p-1.5 shadow-2xl shadow-black/70 ${collapsed
                                        ? "bottom-3 left-[calc(100%+8px)] w-56"
                                        : "bottom-[calc(100%+4px)] left-3 right-3"
                                        }`}
                                >
                                    {userMenuLinks.map(({ to, label, icon: Icon }) => (
                                        <button
                                            key={to}
                                            role="menuitem"
                                            onClick={() => {
                                                setUserMenuOpen(false);
                                                navigate(to);
                                            }}
                                            className="flex h-11 w-full cursor-pointer items-center gap-3 rounded-xl px-3 text-sm text-ink-primary transition-colors hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                                        >
                                            <Icon className="h-[18px] w-[18px] text-ink-secondary" />
                                            {label}
                                        </button>
                                    ))}
                                    <div className="mx-2 my-1 h-px bg-line-subtle" />
                                    <button
                                        role="menuitem"
                                        onClick={handleLogout}
                                        className="flex h-11 w-full cursor-pointer items-center gap-3 rounded-xl px-3 text-sm text-rose-400 transition-colors hover:bg-rose-500/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                                    >
                                        <LogOut className="h-[18px] w-[18px]" />
                                        Log out
                                    </button>
                                </div>
                            )}
                        </>
                    ) : collapsed ? (
                        <button
                            onClick={() => navigate("/login")}
                            title="Log in"
                            aria-label="Log in"
                            className="mx-auto grid h-10 w-10 cursor-pointer place-items-center rounded-xl bg-action text-action-ink transition-colors hover:bg-action-hover active:bg-action-active focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                        >
                            <LogIn className="h-5 w-5" />
                        </button>
                    ) : (
                        <div className="flex flex-col gap-2 rounded-2xl bg-surface-elevated p-3">
                            <p className="text-xs leading-snug text-ink-secondary">
                                Sign up to get personalized recommendations and track your game librarys.
                            </p>
                            <button
                                onClick={() => navigate("/login")}
                                className="flex h-9 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-action text-xs font-bold text-action-ink transition-colors hover:bg-action-hover active:bg-action-active focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                            >
                                <LogIn className="h-4 w-4" />
                                Log in
                            </button>
                            <button
                                onClick={() => navigate("/register")}
                                className="h-8 w-full cursor-pointer rounded-xl bg-surface-card text-xs font-semibold text-ink-primary transition-colors hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                            >
                                Create account
                            </button>
                        </div>
                    )}

                    {/* Campana en modo colapsado (solo autenticados) */}
                    {user && collapsed && (
                        <button
                            onClick={() => navigate("/notifications")}
                            aria-label="Notifications"
                            title="Notifications"
                            className="relative mx-auto mt-2 grid h-10 w-10 cursor-pointer place-items-center rounded-xl text-ink-secondary transition-colors hover:bg-surface-hover hover:text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                        >
                            <Bell className="h-5 w-5" />
                            {unreadCount > 0 && (
                                <span
                                    aria-hidden="true"
                                    className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full bg-selection ring-2 ring-surface-deep"
                                />
                            )}
                        </button>
                    )}

                    {/* Botón contraer */}
                    <button
                        onClick={toggleCollapse}
                        aria-label={
                            collapsed ? "Expand sidebar" : "Collapse sidebar"
                        }
                        aria-expanded={!collapsed}
                        className={`mt-1 hidden h-10 w-full cursor-pointer items-center gap-3 rounded-xl px-3 text-sm text-ink-secondary transition-colors hover:bg-surface-hover hover:text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus lg:flex ${collapsed ? "justify-center px-0" : ""
                            }`}
                    >
                        {collapsed ? (
                            <PanelLeftOpen className="h-[18px] w-[18px] shrink-0" />
                        ) : (
                            <>
                                <PanelLeftClose className="h-[18px] w-[18px] shrink-0" />
                                <span>Collapse</span>
                            </>
                        )}
                    </button>
                </div>
            </aside>

            {/* Contenido principal */}
            <main className="custom-scrollbar h-full min-w-0 flex-1 overflow-y-auto bg-surface-canvas">
                <Outlet />
            </main>

            <SearchModal
                isOpen={isSearchOpen}
                onClose={() => setIsSearchOpen(false)}
            />
        </div>
    );
}