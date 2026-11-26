import { useState, memo } from 'react';
import { useNavigate } from 'react-router-dom';
import { FolderPlus, MoreHorizontal } from 'lucide-react';
import { getGameCover, formatIGDBImage, PLACEHOLDER_COVER } from '../../utils/formatters';
import GameLikeButton from './GameLikeButton';
import StarRating from './StarRating';
import AddToCollectionModal from '../collections/AddToCollectionModal';
import { useCardMenu } from '../../hooks/useCardMenu';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const LikedGameCard = ({ game, showAddButton = true }) => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const cardId = `liked-${game.id || game.igdb_game_id}`;
    const { isOpen: showOptionsMenu, open: openOptionsMenu, close: closeOptionsMenu, toggle: toggleOptionsMenu } = useCardMenu(cardId);
    const [isCollectionModalOpen, setIsCollectionModalOpen] = useState(false);

    // Obtener artwork (banner superior)
    const artwork = game.screenshots?.[0]?.url || game.artworks?.[0]?.url || game.cover?.url;
    const artworkUrl = artwork
        ? formatIGDBImage(artwork, 't_screenshot_med')
        : getGameCover(game);

    // Cover (círculo)
    const coverUrl = getGameCover(game);

    // Género y año
    const genre = game.genres?.[0]?.name || 'Unknown';
    const genreId = game.genres?.[0]?.id;
    const year = game.first_release_date
        ? new Date(game.first_release_date * 1000).getFullYear()
        : 'TBA';

    const gameId = game.id || game.igdb_game_id;
    const slug = game.slug || gameId;

    const currentRating = game.owner_rating || 0;

    const handleAddToCollectionClick = (e) => {
        e.preventDefault();
        e.stopPropagation();

        if (!user) {
            sessionStorage.setItem('redirectAfterLogin', `/game/${slug}`);
            toast.error('Log in to add games to your collection');
            return;
        }

        setIsCollectionModalOpen(true);
    };

    return (
        <div className="relative h-full">
            {/* Card Container */}
            <div
                onClick={() => navigate(`/game/${slug}`)}
                className="group flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl bg-surface-card shadow-md shadow-black/30 transition-all duration-200 hover:-translate-y-1 hover:bg-surface-elevated"
            >
                {/* Header con Botón Like, Rating (hover) y Options Menu */}
                <div className="relative flex h-16 w-full items-center justify-center px-4">
                    {/* Like Button (Izquierda) */}
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute left-4 top-4 z-20"
                    >
                        <GameLikeButton
                            igdbGameId={gameId}
                            gameName={game.name}
                            coverUrl={game.cover?.image_id || game.cover?.url}
                            size="sm"
                            showCount={true}
                            rounded="rounded-md"
                        />
                    </div>

                    {/* Star Rating (Centro, on hover) */}
                    {currentRating > 0 && (
                        <div className="pointer-events-none z-10 opacity-0 transition-opacity group-hover:opacity-100">
                            <StarRating rating={currentRating} interactive={false} />
                        </div>
                    )}

                    <div className="absolute right-4 top-4 z-30" data-card-menu={cardId}>
                        <button
                            type="button"
                            onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                toggleOptionsMenu();
                            }}
                            className="cursor-pointer rounded-md p-2 text-ink-secondary transition-colors hover:bg-surface-hover hover:text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                        >
                            <MoreHorizontal size={20} />
                        </button>

                        {/* Options Dropdown */}
                        {showOptionsMenu && (
                            <div
                                className="absolute right-0 top-full z-50 mt-1 w-48 overflow-hidden rounded-lg border border-line bg-surface-elevated py-1 shadow-xl shadow-black/70"
                                onClick={(e) => e.stopPropagation()}
                            >
                                {showAddButton && (
                                    <button
                                        type="button"
                                        onClick={(e) => {
                                            closeOptionsMenu();
                                            handleAddToCollectionClick(e);
                                        }}
                                        className="flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-sm text-ink-secondary transition-colors hover:bg-surface-hover hover:text-selection"
                                    >
                                        <FolderPlus size={16} />
                                        <span>Add to Collection</span>
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* Artwork Banner */}
                <div className="mx-4 mb-8">
                    <img
                        src={artworkUrl}
                        alt={game.name}
                        className="h-32 w-full rounded-lg bg-surface-deep object-cover"
                        loading="lazy"
                        onError={(e) => {
                            e.target.src = PLACEHOLDER_COVER;
                        }}
                    />
                </div>

                {/* Cover Circular (mitad incrustado) */}
                <div className="relative z-10 -mt-12 mb-3 flex justify-center">
                    <img
                        src={coverUrl}
                        alt={game.name}
                        className="h-24 w-24 rounded-full border-4 border-surface-card bg-surface-deep object-cover transition-colors group-hover:border-selection"
                        loading="lazy"
                    />
                </div>

                {/* Info del juego */}
                <div className="relative flex flex-grow flex-col px-4 pb-5 text-center">
                    <h3
                        className="mb-1 line-clamp-2 min-h-[3rem] px-6 text-base font-bold text-ink-primary"
                        title={game.name}
                    >
                        {game.name}
                    </h3>
                    <div className="mt-auto">
                        <p className="relative z-20 text-sm text-ink-secondary">
                            {genreId ? (
                                <span
                                    className="cursor-pointer transition-colors hover:text-action hover:underline"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        navigate(`/explore?genres=${genreId}`);
                                    }}
                                >
                                    {genre}
                                </span>
                            ) : (
                                genre
                            )}{' '}
                            • {year}
                        </p>
                    </div>
                </div>
            </div>

            {/* Add to Collection Modal */}
            {isCollectionModalOpen && (
                <AddToCollectionModal
                    isOpen={isCollectionModalOpen}
                    onClose={() => setIsCollectionModalOpen(false)}
                    game={game}
                />
            )}
        </div>
    );
};

export default memo(LikedGameCard);
