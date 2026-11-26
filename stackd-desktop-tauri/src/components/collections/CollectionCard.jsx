import { PlayingCardsFan, Edit3, Heart, Lock, Globe, MessageSquare } from 'lucide-react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { getGameCover } from '../../utils/formatters';
import { getAvatarUrl } from '../../utils/avatar';

const CollectionCard = ({ collection, isOwner, showCreator = false, showPrivacy = true }) => {
    const navigate = useNavigate();
    const location = useLocation();

    // collection.preview_games será un array de hasta 3 ids/covers
    const covers = collection.preview_games || [];
    const totalGames = collection.game_count || 0;

    // Mapeo básico de imágenes, si no hay cover usamos un placeholder propio o icono
    const renderCoversCollage = () => {
        if (covers.length === 0) {
            return (
                <div className="flex h-full w-full items-center justify-center bg-surface-deep">
                    <PlayingCardsFan size={48} className="text-ink-muted" />
                </div>
            );
        }

        if (covers.length === 1) {
            return (
                <img
                    src={getGameCover(covers[0])}
                    alt="Cover 1"
                    className="h-full w-full object-cover"
                />
            );
        }

        if (covers.length === 2) {
            return (
                <div className="flex h-full w-full">
                    <img
                        src={getGameCover(covers[0])}
                        alt="Cover 1"
                        className="h-full w-1/2 border-r border-surface-card object-cover"
                    />
                    <img
                        src={getGameCover(covers[1])}
                        alt="Cover 2"
                        className="h-full w-1/2 object-cover"
                    />
                </div>
            );
        }

        // 3 covers (o más, pero solo mostramos 3)
        return (
            <div className="flex h-full w-full">
                <img
                    src={getGameCover(covers[0])}
                    alt="Cover 1"
                    className="h-full w-1/2 border-r border-surface-card object-cover"
                />
                <div className="flex h-full w-1/2 flex-col">
                    <img
                        src={getGameCover(covers[1])}
                        alt="Cover 2"
                        className="h-1/2 w-full border-b border-surface-card object-cover"
                    />
                    <img
                        src={getGameCover(covers[2])}
                        alt="Cover 3"
                        className="h-1/2 w-full object-cover"
                    />
                </div>
            </div>
        );
    };

    return (
        <div
            onClick={() => navigate(`/collections/${collection.id}`)}
            className="group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-xl bg-surface-card shadow-md shadow-black/30 transition-all duration-200 hover:-translate-y-1 hover:bg-surface-elevated"
        >
            {/* Collage Area */}
            <div className="relative h-48 w-full bg-surface-deep">
                {renderCoversCollage()}

                {/* Edit Button for Owner */}
                {isOwner && (
                    <button
                        type="button"
                        onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/collections/${collection.id}/edit`, {
                                state: { from: location.pathname },
                            });
                        }}
                        className="absolute right-2 top-2 cursor-pointer rounded-lg bg-surface-deep/85 p-2 text-ink-primary opacity-0 shadow-md backdrop-blur-sm transition-all hover:bg-action hover:text-action-ink focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus group-hover:opacity-100"
                        title="Edit Collection"
                    >
                        <Edit3 size={18} />
                    </button>
                )}
            </div>

            {/* Info Area */}
            <div className="flex flex-grow flex-col p-4">
                <h3
                    className="mb-1 line-clamp-1 text-lg font-bold text-ink-primary"
                    title={collection.title}
                >
                    {collection.title}
                </h3>
                <p
                    className="mb-3 line-clamp-2 flex-grow text-sm text-ink-secondary"
                    title={collection.description}
                >
                    {collection.description || 'No description provided.'}
                </p>

                <div className="mt-auto flex items-center justify-between border-t border-line-subtle pt-2">
                    <div className="flex items-center gap-3 text-sm text-ink-secondary">
                        <div className="flex items-center tabular-nums">
                            <PlayingCardsFan size={14} className="mr-1.5" />
                            <span>
                                {totalGames} game{totalGames !== 1 ? 's' : ''}
                            </span>
                        </div>
                        {showPrivacy &&
                            (collection.is_public ? (
                                <div
                                    className="flex items-center text-ink-muted"
                                    title="Public Collection"
                                >
                                    <Globe size={14} className="mr-1" />
                                    <span className="text-[10px] font-bold uppercase tracking-wider">
                                        Public
                                    </span>
                                </div>
                            ) : (
                                <div
                                    className="flex items-center text-selection/80"
                                    title="Private Collection"
                                >
                                    <Lock size={14} className="mr-1" />
                                    <span className="text-[10px] font-bold uppercase tracking-wider">
                                        Private
                                    </span>
                                </div>
                            ))}
                    </div>

                    <div className="flex items-center gap-3 text-sm tabular-nums text-ink-secondary">
                        <div className="flex items-center">
                            <MessageSquare size={14} className="mr-1.5" />
                            <span>{collection.comments_count || 0}</span>
                        </div>
                        <div className="flex items-center">
                            <Heart size={14} className="mr-1.5" />
                            <span>{collection.likes_count || 0}</span>
                        </div>
                    </div>
                </div>

                {/* Creator Info */}
                {showCreator && (
                    <div
                        className="mt-4 flex items-center gap-2 border-t border-line-subtle pt-3"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <Link
                            to={`/profile/${collection.creator_username}`}
                            className="h-6 w-6 flex-shrink-0 overflow-hidden rounded-full border border-line bg-surface-deep transition-all hover:ring-2 hover:ring-selection"
                        >
                            <img
                                src={getAvatarUrl(
                                    {
                                        avatar_url: collection.creator_avatar_url,
                                        avatar_static_url: collection.creator_avatar_static_url,
                                    },
                                    { animated: false }
                                )}
                                alt={collection.creator_username}
                                className="h-full w-full object-cover"
                            />
                        </Link>
                        <span className="truncate text-sm text-ink-secondary">
                            by{' '}
                            <Link
                                to={`/profile/${collection.creator_username}`}
                                className="font-medium text-ink-primary transition-colors hover:text-action"
                            >
                                {collection.creator_username}
                            </Link>
                        </span>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CollectionCard;