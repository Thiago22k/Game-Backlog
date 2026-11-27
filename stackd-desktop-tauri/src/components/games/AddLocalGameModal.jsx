import { useEffect, useMemo, useRef, useState } from "react";
import { open } from "@tauri-apps/plugin-dialog";
import { invoke } from "@tauri-apps/api/core";
import {
    Search,
    X,
    FolderSearch,
    CheckCircle2,
    AlertTriangle,
    ShieldAlert,
    HardDrive,
    Plus,
    Gamepad2,
} from "lucide-react";
import toast from "react-hot-toast";
import axios from "../../api/axios";
import { ENDPOINTS } from "../../utils/constants";
import { getGameCover, PLACEHOLDER_COVER } from "../../utils/formatters";
import {
    getAllLinkedExecutables,
    setLinkedExecutable,
} from "../../utils/localExecutables";

const INITIAL_STATUS_OPTIONS = [
    { value: "backlog", label: "Backlog" },
    { value: "playing", label: "Playing" },
    { value: "completed", label: "Completed" },
    { value: "wishlist", label: "Wishlist" },
    { value: "dropped", label: "Dropped" },
];

const STATUS_BADGE_LABELS = {
    playing: "Playing",
    completed: "Completed",
    backlog: "Backlog",
    wishlist: "Wishlist",
    dropped: "Dropped",
};

export default function AddLocalGameModal({
    isOpen,
    onClose,
    userGames = [],
    installedSteamIds = new Set(),
    onAdded,
}) {
    const [query, setQuery] = useState("");
    const [remoteResults, setRemoteResults] = useState([]);
    const [searching, setSearching] = useState(false);
    const [processingId, setProcessingId] = useState(null);
    const [defaultStatusMap, setDefaultStatusMap] = useState({});
    const [pendingWarning, setPendingWarning] = useState(null);
    const [blockedReason, setBlockedReason] = useState(null);

    const inputRef = useRef(null);

    useEffect(() => {
        if (!isOpen) return;
        setQuery("");
        setRemoteResults([]);
        setSearching(false);
        setProcessingId(null);
        setPendingWarning(null);
        setBlockedReason(null);

        document.body.style.overflow = "hidden";
        const frame = requestAnimationFrame(() => inputRef.current?.focus());
        return () => {
            cancelAnimationFrame(frame);
            document.body.style.overflow = "";
        };
    }, [isOpen]);

    useEffect(() => {
        if (!isOpen) return;
        const onKeyDown = (e) => {
            if (e.key === "Escape") {
                e.preventDefault();
                onClose();
            }
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [isOpen, onClose]);

    // Mapa rápido de juegos en la biblioteca por igdb_game_id
    const libraryMap = useMemo(() => {
        const map = new Map();
        for (const item of userGames) {
            if (item?.igdb_game_id) {
                map.set(Number(item.igdb_game_id), item);
            }
        }
        return map;
    }, [userGames]);

    // Juegos de la biblioteca aún sin .exe vinculado ni instalados en Steam
    const unlinkedLibraryGames = useMemo(() => {
        const linkedMap = getAllLinkedExecutables();
        return userGames
            .filter((g) => {
                const igdbId = Number(g.igdb_game_id);
                const appId = Number(
                    g.steam_appid || g.game_details?.steam_appid || 0
                );
                const hasExe = Boolean(linkedMap[String(igdbId)]?.exePath);
                const isSteamInstalled =
                    appId > 0 && installedSteamIds.has(appId);
                return !hasExe && !isSteamInstalled;
            })
            .map((g) => {
                const details = g.game_details || g;
                return {
                    id: Number(g.igdb_game_id),
                    name: details.name || g.name || "Untitled Game",
                    cover: details.cover,
                    first_release_date: details.first_release_date,
                    genres: details.genres,
                    involved_companies: details.involved_companies,
                    alternative_names: details.alternative_names,
                    inLibrary: true,
                    libraryStatus: g.status,
                };
            });
    }, [userGames, installedSteamIds, isOpen]);

    // Búsqueda remota en IGDB con debounce
    useEffect(() => {
        const trimmed = query.trim();
        if (!trimmed) {
            setRemoteResults([]);
            setSearching(false);
            return;
        }

        const controller = new AbortController();
        setSearching(true);

        const timer = setTimeout(async () => {
            try {
                const res = await axios.get(
                    `${ENDPOINTS.GAMES.SEARCH}?query=${encodeURIComponent(trimmed)}`,
                    { signal: controller.signal }
                );
                const games = (res.data?.games || []).slice(0, 10);
                setRemoteResults(games);
            } catch (err) {
                if (err.name !== "CanceledError" && err.code !== "ERR_CANCELED") {
                    setRemoteResults([]);
                }
            } finally {
                if (!controller.signal.aborted) {
                    setSearching(false);
                }
            }
        }, 250);

        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [query]);

    // Lista final mostrada: sugerencias de biblioteca sin .exe o resultados combinados
    const displayItems = useMemo(() => {
        const trimmed = query.trim().toLowerCase();
        if (!trimmed) {
            return unlinkedLibraryGames.slice(0, 12);
        }

        const localMatches = unlinkedLibraryGames.filter((g) =>
            g.name.toLowerCase().includes(trimmed)
        );
        const seen = new Set(localMatches.map((g) => g.id));

        const merged = [...localMatches];
        for (const r of remoteResults) {
            const id = Number(r.id);
            if (seen.has(id)) continue;
            seen.add(id);
            const libEntry = libraryMap.get(id);
            merged.push({
                ...r,
                id,
                inLibrary: Boolean(libEntry),
                libraryStatus: libEntry?.status || null,
            });
        }
        return merged;
    }, [query, unlinkedLibraryGames, remoteResults, libraryMap]);

    const handleSelectAndLinkExe = async (game) => {
        if (processingId) return;
        const gameId = Number(game.id);
        const gameName = game.name || "Game";

        try {
            const selected = await open({
                multiple: false,
                title: `Select executable for ${gameName}`,
                filters: [{ name: "Windows Executable", extensions: ["exe"] }],
            });
            if (!selected) return;
            const exePath = Array.isArray(selected) ? selected[0] : selected;

            setProcessingId(gameId);
            setPendingWarning(null);
            setBlockedReason(null);

            const developer =
                game.involved_companies
                    ?.filter((ic) => ic.developer)
                    .map((ic) => ic.company?.name)
                    .filter(Boolean)
                    .join(", ") || null;

            const alternativeNames = Array.isArray(game.alternative_names)
                ? game.alternative_names.map((a) => a.name).filter(Boolean)
                : [];

            const result = await invoke("validate_game_executable", {
                exePath,
                gameName,
                alternativeNames,
                developer,
            });

            if (result.status === "blocked") {
                setBlockedReason(
                    result.reason ||
                    "System and non-game applications are not allowed."
                );
                return;
            }

            const chosenStatus = defaultStatusMap[gameId] || "backlog";

            if (result.status === "verified") {
                if (!game.inLibrary) {
                    await axios.post(ENDPOINTS.GAMES.USER_GAMES, {
                        igdb_game_id: gameId,
                        status: chosenStatus,
                    });
                }

                setLinkedExecutable(gameId, {
                    exePath: result.exe_path,
                    fileName: result.file_name,
                    productName: result.product_name,
                    score: result.score,
                    verified: true,
                });

                window.dispatchEvent(new Event("stackd:library-updated"));
                toast.success(
                    game.inLibrary
                        ? `${gameName} linked (${result.score}% match)`
                        : `${gameName} added to ${STATUS_BADGE_LABELS[chosenStatus]} & linked`
                );
                onAdded?.();
                onClose();
                return;
            }

            setPendingWarning({
                game,
                chosenStatus,
                validation: result,
            });
        } catch (err) {
            toast.error(
                typeof err === "string"
                    ? err
                    : err.response?.data?.error || "Failed to link game"
            );
        } finally {
            setProcessingId(null);
        }
    };

    const handleConfirmWarning = async () => {
        if (!pendingWarning) return;
        const { game, chosenStatus, validation } = pendingWarning;
        const gameId = Number(game.id);
        const gameName = game.name || "Game";

        try {
            setProcessingId(gameId);
            if (!game.inLibrary) {
                await axios.post(ENDPOINTS.GAMES.USER_GAMES, {
                    igdb_game_id: gameId,
                    status: chosenStatus,
                });
            }

            setLinkedExecutable(gameId, {
                exePath: validation.exe_path,
                fileName: validation.file_name,
                productName: validation.product_name,
                score: validation.score,
                verified: false,
            });

            window.dispatchEvent(new Event("stackd:library-updated"));
            toast.success(
                game.inLibrary
                    ? `${gameName} linked (launch only)`
                    : `${gameName} added & linked (launch only)`
            );
            setPendingWarning(null);
            onAdded?.();
            onClose();
        } catch (err) {
            toast.error(
                err.response?.data?.error || "Failed to add game to library"
            );
        } finally {
            setProcessingId(null);
        }
    };

    if (!isOpen) return null;

    const trimmedQuery = query.trim();

    return (
        <div
            onMouseDown={(e) => {
                if (e.target === e.currentTarget) onClose();
            }}
            className="fixed inset-0 z-[300] flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-6"
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="addLocalGameTitle"
                className="flex h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl bg-surface-elevated text-ink-primary shadow-2xl shadow-black/70 sm:h-[620px] sm:rounded-3xl"
            >
                {/* Header */}
                <header className="flex items-center justify-between gap-4 px-5 pb-3 pt-5 sm:px-6">
                    <div className="flex items-center gap-3">
                        <div className="grid h-10 w-10 place-items-center rounded-xl bg-action/15 text-action">
                            <HardDrive className="h-5 w-5" />
                        </div>
                        <div>
                            <h2
                                id="addLocalGameTitle"
                                className="text-lg font-extrabold text-ink-primary"
                            >
                                Add Local Game
                            </h2>
                            <p className="text-xs text-ink-secondary">
                                Pick a game from your library or search to link its{" "}
                                <code className="font-mono text-ink-primary">.exe</code>
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close modal"
                        className="grid h-10 w-10 cursor-pointer place-items-center rounded-xl text-ink-secondary transition-colors hover:bg-surface-hover hover:text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </header>

                {/* Buscador */}
                <div className="px-5 pb-3 sm:px-6">
                    <div className="flex items-center gap-3 rounded-2xl bg-surface-card px-4 py-2.5">
                        <Search className="h-4 w-4 shrink-0 text-ink-secondary" />
                        <input
                            ref={inputRef}
                            type="text"
                            value={query}
                            onChange={(e) => {
                                setQuery(e.target.value);
                                setBlockedReason(null);
                                setPendingWarning(null);
                            }}
                            placeholder="Search your library or any game"
                            className="h-7 min-w-0 flex-1 bg-transparent text-sm text-ink-primary placeholder:text-ink-muted focus:outline-none"
                        />
                        {query && (
                            <button
                                type="button"
                                onClick={() => setQuery("")}
                                aria-label="Clear search"
                                className="grid h-7 w-7 cursor-pointer place-items-center rounded-lg text-ink-secondary hover:bg-surface-hover hover:text-ink-primary"
                            >
                                <X className="h-3.5 w-3.5" />
                            </button>
                        )}
                    </div>
                </div>

                {/* Alertas de validación */}
                {blockedReason && (
                    <div className="mx-5 mb-3 flex items-start gap-3 rounded-2xl bg-rose-500/15 p-3.5 text-rose-200 sm:mx-6">
                        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
                        <div className="text-xs">
                            <p className="font-semibold text-ink-primary">
                                Executable rejected
                            </p>
                            <p className="mt-0.5 text-rose-200/90">{blockedReason}</p>
                        </div>
                    </div>
                )}

                {pendingWarning && (
                    <div className="mx-5 mb-3 rounded-2xl bg-amber-500/15 p-3.5 sm:mx-6">
                        <div className="flex items-start gap-3">
                            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
                            <div className="min-w-0 flex-1">
                                <p className="text-xs font-semibold text-ink-primary">
                                    Low match confidence ({pendingWarning.validation.score}%) for{" "}
                                    {pendingWarning.game.name}
                                </p>
                                <p className="mt-1 text-xs leading-relaxed text-amber-100/90">
                                    {pendingWarning.validation.reason} Playtime will not be
                                    counted if you link it anyway.
                                </p>
                                <div className="mt-2.5 flex flex-wrap gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setPendingWarning(null)}
                                        className="cursor-pointer rounded-xl bg-surface-card px-3 py-1.5 text-xs font-semibold text-ink-primary hover:bg-surface-hover"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleConfirmWarning}
                                        disabled={Boolean(processingId)}
                                        className="cursor-pointer rounded-xl bg-amber-400 px-3 py-1.5 text-xs font-bold text-ink-inverse hover:bg-amber-300 disabled:opacity-50"
                                    >
                                        Link Anyway
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Lista de juegos */}
                <div className="custom-scrollbar min-h-0 flex-1 overflow-y-auto px-5 pb-6 sm:px-6">
                    <p className="pb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                        {trimmedQuery
                            ? `Results (${displayItems.length})`
                            : `In Your Library Without Executable (${unlinkedLibraryGames.length})`}
                    </p>

                    {searching ? (
                        <div className="space-y-2">
                            {Array.from({ length: 4 }).map((_, i) => (
                                <div
                                    key={i}
                                    className="flex animate-pulse items-center gap-3 rounded-2xl bg-surface-card p-3"
                                >
                                    <div className="h-14 w-11 rounded-lg bg-surface-elevated" />
                                    <div className="flex-1 space-y-2">
                                        <div className="h-4 w-1/2 rounded bg-surface-elevated" />
                                        <div className="h-3 w-1/3 rounded bg-surface-elevated/70" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : displayItems.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-line bg-surface-card p-8 text-center">
                            <Gamepad2 className="mx-auto h-9 w-9 text-ink-muted" />
                            <p className="mt-2 text-sm font-semibold text-ink-primary">
                                {trimmedQuery
                                    ? `No games found for "${trimmedQuery}"`
                                    : "All games in your library are already linked or installed"}
                            </p>
                            <p className="mt-1 text-xs text-ink-secondary">
                                Type a game title above to search, add it to your
                                library, and link its executable.
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-2">
                            {displayItems.map((game) => {
                                const releaseYear = game.first_release_date
                                    ? new Date(
                                        game.first_release_date * 1000
                                    ).getUTCFullYear()
                                    : null;
                                const isBusy = processingId === game.id;
                                const chosenStatus =
                                    defaultStatusMap[game.id] || "backlog";

                                return (
                                    <div
                                        key={game.id}
                                        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-surface-card p-3 transition-colors hover:bg-surface-hover/60"
                                    >
                                        <div className="flex min-w-0 flex-1 items-center gap-3">
                                            <img
                                                src={getGameCover(game)}
                                                alt={game.name}
                                                onError={(e) => {
                                                    e.target.src = PLACEHOLDER_COVER;
                                                }}
                                                className="h-14 w-11 shrink-0 rounded-lg bg-surface-deep object-cover"
                                            />
                                            <div className="min-w-0 flex-1">
                                                <p
                                                    title={game.name}
                                                    className="truncate text-sm font-bold text-ink-primary"
                                                >
                                                    {game.name}
                                                </p>
                                                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-ink-secondary">
                                                    {releaseYear && <span>{releaseYear}</span>}
                                                    {game.inLibrary ? (
                                                        <span className="inline-flex items-center gap-1 rounded-md bg-status-success/15 px-2 py-0.5 text-[11px] font-semibold text-status-success">
                                                            <CheckCircle2 className="h-3 w-3" />
                                                            In Library ·{" "}
                                                            {STATUS_BADGE_LABELS[
                                                                game.libraryStatus
                                                            ] || "Saved"}
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center gap-1 rounded-md bg-surface-elevated px-2 py-0.5 text-[11px] font-medium text-ink-secondary">
                                                            <Plus className="h-3 w-3" />
                                                            Not in library
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex shrink-0 items-center gap-2">
                                            {!game.inLibrary && (
                                                <select
                                                    aria-label="Initial library status"
                                                    value={chosenStatus}
                                                    disabled={isBusy}
                                                    onChange={(e) =>
                                                        setDefaultStatusMap((prev) => ({
                                                            ...prev,
                                                            [game.id]: e.target.value,
                                                        }))
                                                    }
                                                    className="h-9 cursor-pointer rounded-xl bg-surface-elevated px-2.5 text-xs font-semibold text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                                                >
                                                    {INITIAL_STATUS_OPTIONS.map((opt) => (
                                                        <option
                                                            key={opt.value}
                                                            value={opt.value}
                                                        >
                                                            {opt.label}
                                                        </option>
                                                    ))}
                                                </select>
                                            )}

                                            <button
                                                type="button"
                                                disabled={isBusy}
                                                onClick={() => handleSelectAndLinkExe(game)}
                                                className="flex h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-action px-3.5 text-xs font-bold text-action-ink transition-colors hover:bg-action-hover active:bg-action-active focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:cursor-not-allowed disabled:opacity-50"
                                            >
                                                <FolderSearch className="h-3.5 w-3.5" />
                                                {isBusy
                                                    ? "Inspecting..."
                                                    : game.inLibrary
                                                        ? "Select .exe"
                                                        : "Add & Select .exe"}
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}