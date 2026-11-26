import { useState, useEffect, memo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, Plus, Check, MoreHorizontal, FolderPlus, Heart } from 'lucide-react';
import { getGameCover, formatIGDBImage, PLACEHOLDER_COVER } from '../../utils/formatters';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import AddToCollectionModal from '../collections/AddToCollectionModal';
import { useGameLikes } from '../../hooks/useGameLikes';
import { useCardMenu } from '../../hooks/useCardMenu';

const AnticipatedGameCard = ({ game, interactive = false, onWishlistToggle, showWishlistButton = true, showAddButton = true }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [isInWishlist, setIsInWishlist] = useState(game.status === 'wishlist');
  const cardId = `anticipated-${game.id}`;
  const { isOpen: showOptionsMenu, open: openOptionsMenu, close: closeOptionsMenu, toggle: toggleOptionsMenu } = useCardMenu(cardId);
  const [isCollectionModalOpen, setIsCollectionModalOpen] = useState(false);
  const { liked, likesCount, toggling, toggleLike } = useGameLikes(game.id);

  // Sincronizar con props cuando cambien
  useEffect(() => {
    setIsInWishlist(game.status === 'wishlist');
  }, [game.status]);

  // Calcular countdown
  const getCountdown = () => {
    if (!game.first_release_date) {
      return { text: 'TBA', color: 'bg-surface-elevated text-ink-secondary' };
    }

    const releaseDate = new Date(game.first_release_date * 1000);
    const now = new Date();
    const daysUntil = Math.ceil((releaseDate - now) / (1000 * 60 * 60 * 24));

    if (daysUntil < 0) {
      return { text: 'Out Now!', color: 'bg-status-success/15 text-status-success' };
    } else if (daysUntil === 0) {
      return { text: 'Releases Today!', color: 'bg-selection text-selection-ink' };
    } else if (daysUntil <= 30) {
      return {
        text: `Releases in ${daysUntil} day${daysUntil > 1 ? 's' : ''}`,
        color: 'bg-selection text-selection-ink',
      };
    } else {
      const options = { month: 'short', day: 'numeric', year: 'numeric' };
      return {
        text: releaseDate.toLocaleDateString('en-US', options),
        color: 'bg-surface-elevated text-ink-secondary',
      };
    }
  };

  const countdown = getCountdown();

  const handleWishlistClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!interactive) {
      sessionStorage.setItem('redirectAfterLogin', `/game/${game.slug || game.id}`);
      toast.error('Log in to add games to your wishlist');
      return;
    }

    // Toggle wishlist
    const newStatus = isInWishlist ? null : 'wishlist';
    setIsInWishlist(!isInWishlist);

    if (onWishlistToggle) {
      await onWishlistToggle(game.id, newStatus);
    }
  };

  const handleAddToCollectionClick = (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      sessionStorage.setItem('redirectAfterLogin', `/game/${game.slug || game.id}`);
      toast.error('Log in to add games to your collection');
      return;
    }

    setIsCollectionModalOpen(true);
  };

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

  return (
    <div className="relative h-full">
      <div
        onClick={() => navigate(`/game/${game.slug || game.id}`)}
        className="group flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl bg-surface-card shadow-md shadow-black/30 transition-all duration-200 hover:-translate-y-1 hover:bg-surface-elevated"
      >
        {/* Header con Countdown */}
        <div className="relative flex h-16 w-full items-center justify-between px-4">
          {/* Countdown Badge */}
          <div
            className={`absolute left-4 top-4 flex items-center gap-2 rounded-md px-3 py-1 text-sm font-semibold ${countdown.color}`}
          >
            <Clock size={14} />
            {countdown.text}
          </div>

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
                {/* Like option */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    closeOptionsMenu();
                    if (!user) {
                      toast.error('Log in to like games');
                      return;
                    }
                    toggleLike(game.name, game.cover?.image_id);
                  }}
                  disabled={toggling}
                  className={`flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-sm transition-colors ${liked
                    ? 'text-pink-400 hover:bg-surface-hover'
                    : 'text-ink-secondary hover:bg-surface-hover hover:text-pink-400'
                    } ${toggling ? 'cursor-wait opacity-60' : ''}`}
                >
                  <Heart size={16} className={liked ? 'fill-pink-400' : ''} />
                  <span>
                    {liked
                      ? `Unlike${likesCount > 0 ? ` (${likesCount})` : ''}`
                      : `Like${likesCount > 0 ? ` (${likesCount})` : ''}`}
                  </span>
                </button>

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
        <div className="-mt-12 mb-3 flex justify-center">
          <img
            src={coverUrl}
            alt={game.name}
            className="h-24 w-24 rounded-full border-4 border-surface-card bg-surface-deep object-cover transition-colors group-hover:border-selection"
            loading="lazy"
          />
        </div>

        {/* Info del juego */}
        <div className="flex flex-grow flex-col px-4 pb-4 text-center">
          <h3 className="mb-1 line-clamp-2 min-h-[3rem] text-base font-bold text-ink-primary">
            {game.name}
          </h3>
          <p className="relative z-20 mb-3 text-sm text-ink-secondary">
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

          {/* Botón Wishlist */}
          <div className="mt-auto">
            {showWishlistButton && (
              <button
                type="button"
                onClick={handleWishlistClick}
                className={`flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border py-2 text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus ${isInWishlist
                  ? 'border-selection-border bg-selection-bg text-selection hover:bg-selection/20'
                  : 'border-line bg-surface-elevated text-ink-primary hover:bg-surface-hover'
                  }`}
              >
                {isInWishlist ? (
                  <>
                    <Check size={16} />
                    In Wishlist
                  </>
                ) : (
                  <>
                    <Plus size={16} />
                    Add to Wishlist
                  </>
                )}
              </button>
            )}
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

export default memo(AnticipatedGameCard);