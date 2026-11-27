import { memo } from "react";
import { useNavigate } from "react-router-dom";
import {
    Play,
    Download,
    FolderSearch,
    Settings,
    Gamepad2,
    HardDrive,
    Archive,
    Check,
    ShoppingCart,
    Trash2,
    Library,
    FileCog,
} from "lucide-react";
import { getGameCover } from "../../utils/formatters";
import SteamIcon from "../../assets/steam-icon.svg?react";

function formatPlaytimeShort(minutes) {
    const total = Number(minutes) || 0;
    if (total <= 0) return "Not played";
    if (total < 60) return `${total}m`;

    const hrs = Math.floor(total / 60);
    const mins = total % 60;

    if (hrs >= 100 || mins === 0) return `${hrs}h`;
    return `${hrs}h ${mins}m`;
}

function formatRelativeTime(dateInput) {
    if (!dateInput) return "Never";
    const diffMs = Date.now() - new Date(dateInput).getTime();
    if (Number.isNaN(diffMs) || diffMs < 0) return "Just now";
    const mins = Math.floor(diffMs / 60000);
    if (mins < 60) return `${Math.max(1, mins)} min ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs} ${hrs === 1 ? "hour" : "hours"} ago`;
    const days = Math.floor(hrs / 24);
    if (days < 30) return `${days} ${days === 1 ? "day" : "days"} ago`;
    const months = Math.floor(days / 30);
    return `${months} ${months === 1 ? "month" : "months"} ago`;
}

function getStatusMeta(status) {
    switch (status) {
        case "playing":
            return { label: "Playing", Icon: Play, color: "text-status-success" };
        case "completed":
            return { label: "Completed", Icon: Check, color: "text-status-success" };
        case "backlog":
            return { label: "Backlog", Icon: Archive, color: "text-action" };
        case "wishlist":
            return { label: "Wishlist", Icon: ShoppingCart, color: "text-status-info" };
        case "dropped":
            return { label: "Dropped", Icon: Trash2, color: "text-rose-400" };
        default:
            return { label: "In Library", Icon: Library, color: "text-ink-secondary" };
    }
}

const ContinuePlayingCard = ({
    item,
    isRunning,
    isSteamInstalled,
    lastPlayedValue,
    linkedExe,
    onPlay,
    onInstall,
    onOpenSettings,
}) => {
    const navigate = useNavigate();

    const details = item.game_details || item;
    const slug = details.slug || item.slug || item.igdb_game_id;
    const title = details.name || item.name || "Untitled Game";

    const isSteam = Boolean(
        item.source === "steam" || item.steam_appid || details.steam_appid
    );

    const isReadyToLaunch = Boolean(linkedExe?.exePath || isSteamInstalled);

    const playtimeMins = Number(
        item.playtime_minutes ?? item.playtime_forever ?? 0
    );

    const achievementsTotal = Number(
        item.achievements_total ?? item.steam_achievements_total ?? 0
    );
    const achievementsUnlocked = Number(
        item.achievements_unlocked ?? item.steam_achievements_unlocked ?? 0
    );
    const hasAchievements = achievementsTotal > 0;
    const achievementPct = hasAchievements
        ? Math.min(100, Math.round((achievementsUnlocked / achievementsTotal) * 100))
        : 0;

    const { label: statusLabel, Icon: StatusIcon, color: statusColor } =
        getStatusMeta(item.status);

    const handlePrimaryAction = () => {
        if (isRunning) return;
        if (isReadyToLaunch) {
            onPlay?.(item);
            return;
        }
        if (isSteam) {
            onInstall?.(item);
            return;
        }
        onOpenSettings?.(item);
    };

    return (
        <div className="flex items-stretch gap-4 rounded-2xl bg-surface-card p-4 shadow-md shadow-black/30 transition-colors">
            {/* Carátula vertical con badge limpio de plataforma */}
            <div
                onClick={() => navigate(`/game/${slug}`)}
                className="group relative aspect-[3/4] w-32 shrink-0 cursor-pointer overflow-hidden rounded-xl bg-surface-deep sm:w-36"
            >
                <img
                    src={getGameCover(details)}
                    alt={title}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <span
                    title={isSteam ? "Steam" : "Local"}
                    className="absolute bottom-2 left-2 grid h-7 w-7 place-items-center rounded-lg bg-surface-deep/90 text-ink-primary backdrop-blur-sm"
                >
                    {isSteam ? (
                        <SteamIcon className="h-4 w-4 fill-current" />
                    ) : (
                        <HardDrive className="h-3.5 w-3.5 text-ink-secondary" />
                    )}
                </span>
            </div>

            {/* Información y acciones */}
            <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
                <div className="space-y-2">
                    {/* Título + indicador en vivo si está abierto */}
                    <div className="flex items-center gap-2">
                        <h3
                            onClick={() => navigate(`/game/${slug}`)}
                            title={title}
                            className="min-w-0 flex-1 cursor-pointer truncate text-lg font-extrabold text-ink-primary transition-colors hover:text-selection sm:text-xl"
                        >
                            {title}
                        </h3>
                        {isRunning && (
                            <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-status-success/15 px-2 py-0.5 text-[11px] font-semibold text-status-success">
                                <Gamepad2 className="h-3 w-3 animate-pulse" />
                                Live
                            </span>
                        )}
                    </div>

                    {/* Estado de biblioteca con icono */}
                    <div className="flex items-center gap-1.5 text-xs font-medium text-ink-secondary">
                        <StatusIcon className={`h-3.5 w-3.5 shrink-0 ${statusColor}`} />
                        <span>{statusLabel}</span>
                    </div>

                    {/* Línea única unificada de metadatos */}
                    <p className="truncate text-xs text-ink-secondary">
                        Time played:{" "}
                        <span className="font-semibold tabular-nums text-ink-primary">
                            {formatPlaytimeShort(playtimeMins)}
                        </span>
                        <span className="mx-1.5 text-ink-muted">·</span>
                        Last played:{" "}
                        <span className="font-semibold text-ink-primary">
                            {lastPlayedValue ? formatRelativeTime(lastPlayedValue) : "Never"}
                        </span>
                    </p>

                    {/* Bloque inferior: Barra de logros (Steam) o info de ejecutable (Local) */}
                    {hasAchievements ? (
                        <div className="space-y-1.5 pt-1">
                            <div className="flex items-center justify-between text-xs">
                                <span className="font-medium text-ink-secondary">
                                    Achievements
                                </span>
                                <span className="font-bold tabular-nums text-ink-primary">
                                    {achievementsUnlocked}/{achievementsTotal}
                                </span>
                            </div>
                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-deep">
                                <div
                                    className="h-full rounded-full bg-status-success transition-all duration-300"
                                    style={{ width: `${achievementPct}%` }}
                                />
                            </div>
                        </div>
                    ) : (
                        <div className="flex items-center gap-1.5 truncate pt-1 text-xs text-ink-secondary">
                            <FileCog className="h-3.5 w-3.5 shrink-0 text-ink-muted" />
                            <span className="truncate">
                                {linkedExe?.fileName
                                    ? `${linkedExe.fileName}${linkedExe.verified ? " · Playtime tracked" : ""
                                    }`
                                    : isSteam
                                        ? isSteamInstalled
                                            ? "Installed via Steam"
                                            : "Not installed on this PC"
                                        : "No executable linked"}
                            </span>
                        </div>
                    )}
                </div>

                {/* Fila inferior: Botón inteligente + Engranaje */}
                <div className="flex items-center gap-2 pt-3">
                    <button
                        type="button"
                        onClick={handlePrimaryAction}
                        disabled={isRunning}
                        className={`flex h-10 flex-1 items-center justify-center gap-2 rounded-xl px-4 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus sm:text-sm ${isRunning
                            ? "cursor-not-allowed bg-status-success/15 text-status-success"
                            : isReadyToLaunch
                                ? "cursor-pointer bg-action text-action-ink hover:bg-action-hover active:bg-action-active"
                                : "cursor-pointer bg-surface-elevated text-ink-primary hover:bg-surface-hover"
                            }`}
                    >
                        {isRunning ? (
                            <>
                                <Gamepad2 className="h-4 w-4 animate-pulse" />
                                <span>Running</span>
                            </>
                        ) : isReadyToLaunch ? (
                            <>
                                <Play className="h-4 w-4 fill-current" />
                                <span>Continue</span>
                            </>
                        ) : isSteam ? (
                            <>
                                <Download className="h-4 w-4 text-[#00adee]" />
                                <span>Install</span>
                            </>
                        ) : (
                            <>
                                <FolderSearch className="h-4 w-4 text-selection" />
                                <span>Link executable</span>
                            </>
                        )}
                    </button>

                    <button
                        type="button"
                        onClick={() => onOpenSettings?.(item)}
                        title="Game settings"
                        aria-label="Game settings"
                        className="grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-xl bg-surface-elevated text-ink-secondary transition-colors hover:bg-surface-hover hover:text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                    >
                        <Settings className="h-4 w-4" />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default memo(ContinuePlayingCard);