import { memo } from "react";
import { useNavigate } from "react-router-dom";
import {
    Play,
    Settings,
    Clock,
    HardDriveDownload,
    Gamepad2,
} from "lucide-react";
import {
    getGameCover,
    formatIGDBImage,
    PLACEHOLDER_COVER,
} from "../../utils/formatters";

function formatPlayedLabel(minutes) {
    const total = Number(minutes) || 0;
    if (total <= 0) return "Not played";
    if (total < 60) return `${total} m played`;
    const hrs = Math.floor(total / 60);
    const mins = total % 60;
    if (hrs >= 10 || mins === 0) return `${hrs} h played`;
    return `${hrs}h ${mins}m played`;
}

const ReadyToPlayCard = ({
    gameItem,
    isSteamInstalled,
    isRunning,
    onPlay,
    onOpenSettings,
}) => {
    const navigate = useNavigate();

    const details = gameItem?.game_details || gameItem || {};
    const slug = details.slug || gameItem?.slug || gameItem?.igdb_game_id;
    const title = details.name || gameItem?.name || "Untitled Game";

    const rawArtwork =
        details.artworks?.[0]?.url ||
        details.screenshots?.[0]?.url ||
        details.cover?.url;
    const artworkUrl = rawArtwork
        ? formatIGDBImage(rawArtwork)
        : getGameCover(details);

    const coverUrl = getGameCover(details);
    const playtimeMins = Number(
        gameItem?.playtime_minutes ?? gameItem?.playtime_forever ?? 0
    );

    return (
        <div
            onClick={() => navigate(`/game/${slug}`)}
            className="group flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl bg-surface-card shadow-md shadow-black/30 transition-all duration-200 hover:-translate-y-1 hover:bg-surface-elevated"
        >
            {/* Artwork Banner */}
            <div className="relative mx-4 mb-8 mt-4">
                <img
                    src={artworkUrl}
                    alt={title}
                    className="h-32 w-full rounded-lg bg-surface-deep object-cover"
                    loading="lazy"
                    onError={(e) => {
                        e.target.src = PLACEHOLDER_COVER;
                    }}
                />
            </div>

            {/* Cover Circular (mitad incrustado con el borde de recorte de InteractiveGameCard) */}
            <div className="z-10 -mt-12 mb-3 flex justify-center">
                <img
                    src={coverUrl}
                    alt={title}
                    className="h-24 w-24 rounded-full border-4 border-surface-card bg-surface-deep object-cover transition-colors group-hover:border-selection"
                    loading="lazy"
                    onError={(e) => {
                        e.target.src = PLACEHOLDER_COVER;
                    }}
                />
            </div>

            {/* Info y acciones */}
            <div className="flex flex-grow flex-col px-4 pb-4 text-center">
                <h3
                    className="mb-1.5 line-clamp-2 min-h-[2.75rem] px-2 text-base font-bold text-ink-primary transition-colors group-hover:text-selection"
                    title={title}
                >
                    {title}
                </h3>

                {/* Metadatos: Clock + Time played y HardDriveDownload + Steam/Local */}
                <div className="mb-4 flex items-center justify-center gap-4 text-xs text-ink-secondary">
                    <span className="inline-flex items-center gap-1.5 tabular-nums">
                        <Clock className="h-3.5 w-3.5 shrink-0" />
                        <span>{formatPlayedLabel(playtimeMins)}</span>
                    </span>

                    <span className="inline-flex items-center gap-1.5">
                        <HardDriveDownload className="h-3.5 w-3.5 shrink-0" />
                        <span>{isSteamInstalled ? "Steam" : "Local"}</span>
                    </span>
                </div>

                {/* Fila inferior: Ready to play + Settings */}
                <div
                    onClick={(e) => e.stopPropagation()}
                    className="mt-auto flex items-center gap-2"
                >
                    <button
                        type="button"
                        onClick={() => onPlay?.(gameItem)}
                        disabled={isRunning}
                        className={`flex h-10 flex-1 items-center justify-center gap-2 rounded-xl px-4 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus ${isRunning
                                ? "cursor-not-allowed bg-status-success/15 text-status-success"
                                : "cursor-pointer bg-action text-action-ink hover:bg-action-hover active:bg-action-active"
                            }`}
                    >
                        {isRunning ? (
                            <>
                                <Gamepad2 className="h-4 w-4 animate-pulse" />
                                <span>Running</span>
                            </>
                        ) : (
                            <>
                                <Play className="h-3.5 w-3.5 fill-current" />
                                <span>Ready to play</span>
                            </>
                        )}
                    </button>

                    <button
                        type="button"
                        onClick={() => onOpenSettings?.(gameItem)}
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

export default memo(ReadyToPlayCard);