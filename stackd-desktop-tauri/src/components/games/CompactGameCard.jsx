import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { getGameCover } from '../../utils/formatters';

const CompactGameCard = ({ game }) => {
    const imageUrl = getGameCover(game);

    const releaseYear = game.first_release_date
        ? new Date(game.first_release_date * 1000).getFullYear()
        : 'TBA';

    const genre = game.genres?.[0]?.name || 'Unknown';
    const primaryReason = game.reasons?.[0] || null;

    return (
        <Link
            to={`/game/${game.slug || game.id}`}
            className="group relative flex h-[120px] cursor-pointer flex-row overflow-hidden rounded-xl bg-surface-card shadow-md shadow-black/30 transition-all duration-200 hover:-translate-y-1 hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
        >
            {/* Cover Image */}
            <div className="relative h-full w-[90px] flex-shrink-0 overflow-hidden bg-surface-deep">
                <img
                    src={imageUrl}
                    alt={game.name}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    loading="lazy"
                    onError={(e) => {
                        e.target.src = '/placeholder-game.png';
                    }}
                />
                {game.match_percent && (
                    <span className="absolute bottom-1.5 left-1.5 rounded bg-surface-deep/90 px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-selection">
                        {game.match_percent}%
                    </span>
                )}
            </div>

            {/* Content Area */}
            <div className="flex flex-grow flex-col justify-center overflow-hidden p-3.5">
                <span
                    className="line-clamp-1 text-base font-bold text-ink-primary transition-colors group-hover:text-selection"
                    title={game.name}
                >
                    {game.name}
                </span>
                <span className="mt-1 truncate text-xs text-ink-secondary">
                    {genre} • {releaseYear}
                </span>
                {primaryReason && (
                    <span
                        className="mt-1.5 inline-flex items-center gap-1 truncate text-[11px] text-selection/90"
                        title={primaryReason}
                    >
                        <Sparkles size={11} className="shrink-0" />
                        <span className="truncate">{primaryReason}</span>
                    </span>
                )}
            </div>
        </Link>
    );
};

export default CompactGameCard;