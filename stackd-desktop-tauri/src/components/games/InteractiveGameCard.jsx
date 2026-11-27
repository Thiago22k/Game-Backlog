import { useState, useEffect, memo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Check,
  Play,
  ShoppingCart,
  Trash2,
  Plus,
  FolderPlus,
  MoreHorizontal,
  Archive,
  Heart,
  Sparkles,
  Settings,
} from 'lucide-react';
import { getGameCover, formatIGDBImage, PLACEHOLDER_COVER } from '../../utils/formatters';
import SteamIcon from '../../assets/steam-icon.svg?react';
import StatusMenu from './StatusMenu';
import StarRating from './StarRating';
import AddToCollectionModal from '../collections/AddToCollectionModal';
import { useGameLikes } from '../../hooks/useGameLikes';
import { useCardMenu } from '../../hooks/useCardMenu';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const InteractiveGameCard = ({
  game,
  interactive = false,
  onStatusChange,
  onRatingChange,
  onOpenSettings,
  showStatus = true,
  showAddButton = true,
  showMatchBadge = false,
  showSourceBadge = true,
}) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [showStatusMenu, setShowStatusMenu] = useState(false);
  const cardId = `interactive-${game.id}`;
  const {
    isOpen: showOptionsMenu,
    close: closeOptionsMenu,
    toggle: toggleOptionsMenu,
  } = useCardMenu(cardId);
  const [isCollectionModalOpen, setIsCollectionModalOpen] = useState(false);
  const { liked, likesCount, toggling, toggleLike } = useGameLikes(game.id);

  const [localStatus, setLocalStatus] = useState(game.status || null);
  const [localRating, setLocalRating] = useState(
    game.status ? game.user_rating || 0 : 0
  );

  useEffect(() => {
    setLocalStatus(game.status || null);
    setLocalRating(game.status ? game.user_rating || 0 : 0);
  }, [game.status, game.user_rating]);

  const currentStatus = localStatus;
  const currentRating = localRating;

  const artwork = game.artworks?.[0]?.url || game.cover?.url;
  const artworkUrl = artwork ? formatIGDBImage(artwork) : getGameCover(game);
  const coverUrl = getGameCover(game);

  const genre = game.genres?.[0]?.name || 'Unknown';
  const genreId = game.genres?.[0]?.id;
  const year = game.first_release_date
    ? new Date(game.first_release_date * 1000).getFullYear()
    : 'TBA';

  const handleStatusClick = (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!interactive) {
      sessionStorage.setItem('redirectAfterLogin', `/game/${game.slug || game.id}`);
      toast.error('Log in to add games to your library');
      return;
    }

    setShowStatusMenu(true);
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

  const handleStatusSelect = async (newStatus) => {
    setShowStatusMenu(false);
    setLocalStatus(newStatus);

    if (!newStatus) {
      setLocalRating(0);
    }

    if (onStatusChange) {
      await onStatusChange(game.id, newStatus, localRating);
    }
  };

  const handleRatingClick = async (rating) => {
    setLocalRating(rating);
    if (onRatingChange) {
      await onRatingChange(game.id, rating);
    }
  };

  const getStatusIcon = () => {
    switch (currentStatus) {
      case 'completed':
        return { Icon: Check, color: 'bg-emerald-600 text-ink-primary' };
      case 'playing':
        return { Icon: Play, color: 'bg-blue-600 text-ink-primary' };
      case 'wishlist':
        return { Icon: ShoppingCart, color: 'bg-cyan-600 text-ink-primary' };
      case 'backlog':
        return { Icon: Archive, color: 'bg-purple-600 text-ink-primary' };
      case 'dropped':
        return { Icon: Trash2, color: 'bg-red-600 text-ink-primary' };
      default:
        return { Icon: Plus, color: 'bg-action text-action-ink' };
    }
  };

  const { Icon: StatusIcon, color: statusColor } = getStatusIcon();
  const statusTooltip = currentStatus ? 'Change status' : 'Add to library';

  return (
    <div className="relative h-full">
      <div
        onClick={() => navigate(`/game/${game.slug || game.id}`)}
        className="group flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl bg-surface-card shadow-md shadow-black/30 transition-all duration-200 hover:-translate-y-1 hover:bg-surface-elevated"
      >
        {/* Header con Status y Rating */}
        <div className="relative flex h-16 w-full items-center justify-center px-4">
          {showStatus && (
            <div className="group/badge absolute left-4 top-4">
              <button
                type="button"
                onClick={handleStatusClick}
                aria-label={statusTooltip}
                className={`cursor-pointer rounded-md p-2 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus ${statusColor} ${interactive ? 'hover:scale-110' : ''
                  }`}
              >
                <StatusIcon size={16} />
              </button>
              <div className="pointer-events-none absolute left-0 top-full z-50 mt-1.5 whitespace-nowrap rounded-md bg-surface-deep px-2 py-1 text-xs text-ink-primary opacity-0 shadow-lg shadow-black/60 transition-opacity duration-150 group-hover/badge:opacity-100">
                {statusTooltip}
              </div>
            </div>
          )}

          {currentStatus && (
            <div
              onClick={(e) => e.stopPropagation()}
              className={
                !showStatus
                  ? 'opacity-0 transition-opacity group-hover:opacity-100'
                  : ''
              }
            >
              <StarRating
                rating={currentRating}
                onRate={handleRatingClick}
                interactive={interactive}
              />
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

                {onOpenSettings && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      closeOptionsMenu();
                      onOpenSettings(game);
                    }}
                    className="flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-sm text-ink-secondary transition-colors hover:bg-surface-hover hover:text-ink-primary"
                  >
                    <Settings size={16} />
                    <span>Settings</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Artwork Banner */}
        <div className="relative mx-4 mb-8">
          <img
            src={artworkUrl}
            alt={game.name}
            className="h-32 w-full rounded-lg bg-surface-deep object-cover"
            loading="lazy"
            onError={(e) => {
              e.target.src = PLACEHOLDER_COVER;
            }}
          />
          {showSourceBadge && game.source === 'steam' && (
            <span
              title="Imported from Steam"
              className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-md border border-[#00adee]/30 bg-[#171a21]/90 px-2 py-0.5 text-[10px] font-semibold text-[#00adee] shadow-md backdrop-blur-sm"
            >
              <SteamIcon className="h-3 w-3 fill-[#00adee]" />
              Steam
            </span>
          )}
          {showMatchBadge && game.match_percent && (
            <span
              title={`${game.match_percent}% affinity match`}
              className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-md border border-selection-border bg-surface-deep/90 px-2 py-0.5 text-[10px] font-extrabold tabular-nums text-selection shadow-md backdrop-blur-sm"
            >
              <Sparkles className="h-3 w-3" />
              {game.match_percent}%
            </span>
          )}
        </div>

        {/* Cover Circular (mitad incrustado) */}
        <div className="z-10 -mt-12 mb-3 flex justify-center">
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

      {/* Status Menu */}
      {showStatusMenu && (
        <StatusMenu
          currentStatus={currentStatus}
          onSelect={handleStatusSelect}
          onClose={() => setShowStatusMenu(false)}
        />
      )}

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

export default memo(InteractiveGameCard);