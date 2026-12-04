import React from 'react';
import { Link } from 'react-router-dom';
import RatingBadge from '../common/RatingBadge';
import UserInlineBadges from '../common/UserInlineBadges';
import { formatDistanceToNow } from 'date-fns';
import { enUS } from 'date-fns/locale';
import { getAvatarUrl } from '../../utils/avatar';

const ReviewPreviewCard = ({ review }) => {
    const CONTENT_LIMIT = 150;
    const isTruncated = review.content && review.content.length > CONTENT_LIMIT;
    const displayedContent = isTruncated
        ? review.content.substring(0, CONTENT_LIMIT) + '...'
        : review.content;

    const formatDate = (dateString) => {
        if (!dateString) return '';
        return formatDistanceToNow(new Date(dateString), { addSuffix: true, locale: enUS });
    };

    const focusClasses = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus';
    const linkActionClasses = `text-action hover:text-action-hover hover:underline rounded-sm transition-colors ${focusClasses}`;

    return (
        <div className="bg-surface-card rounded-2xl p-5 shadow-md shadow-black/30 hover:-translate-y-1 hover:bg-surface-hover/60 transition-all duration-200 flex flex-col h-full">
            {/* Header: User & Game */}
            <div className="flex justify-between items-start gap-3 mb-3">
                <div className="flex items-center gap-3 min-w-0 flex-1">
                    <Link
                        to={`/profile/${review.username}`}
                        className={`shrink-0 rounded-full transition-transform hover:scale-105 active:scale-95 ${focusClasses}`}
                    >
                        <img
                            src={getAvatarUrl({
                                avatar_url: review.avatar_url,
                                avatar_static_url: review.avatar_static_url
                            }, { animated: false })}
                            alt={review.username}
                            className="w-10 h-10 rounded-full object-cover ring-1 ring-line-subtle"
                            onError={(e) => { e.target.src = 'https://ui-avatars.com/api/?name=' + review.username + '&background=random'; }}
                        />
                    </Link>
                    <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 min-w-0">
                            <Link
                                to={`/profile/${review.username}`}
                                className={`font-bold text-sm truncate ${linkActionClasses}`}
                            >
                                {review.username}
                            </Link>
                            <UserInlineBadges badges={review.equipped_badges} max={2} fontSize={22} />
                        </div>
                        <p className="text-[11px] font-semibold text-ink-muted">{formatDate(review.created_at)}</p>
                    </div>
                </div>

                {/* Rating Badge */}
                <div className="shrink-0">
                    <RatingBadge rating={parseFloat(review.rating)} size="sm" type="stars" />
                </div>
            </div>

            {/* Game Title */}
            <div className="mb-2.5 truncate">
                <span className="text-xs text-ink-secondary mr-1">Review for</span>
                <Link to={`/game/${review.game_slug || review.igdb_game_id}`} className={`font-bold text-sm ${linkActionClasses}`}>
                    {review.game_name || 'Unknown Game'}
                </Link>
            </div>

            {/* Content Preview */}
            <div className="flex-grow mb-4">
                {review.contains_spoiler ? (
                    <div className="bg-surface-deep p-3.5 rounded-xl border-2 border-dashed border-line-subtle select-none">
                        <div className="flex items-center gap-2 mb-1">
                            <div className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                            <span className="text-[10px] font-black text-ink-secondary uppercase tracking-[0.2em]">
                                Spoiler Content
                            </span>
                        </div>
                        <p className="text-xs text-ink-muted italic">This review contains spoilers. View full review to read.</p>
                    </div>
                ) : (
                    <p className="text-ink-secondary text-sm whitespace-pre-wrap leading-relaxed break-words line-clamp-3">
                        {displayedContent}
                    </p>
                )}
            </div>

            {/* Footer Actions / Links */}
            <div className="mt-auto pt-3 border-t border-line-subtle flex justify-between items-center">
                <div className="flex gap-4 text-xs font-bold text-ink-muted">
                    <div className="flex items-center gap-1">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                        </svg>
                        {review.likes_count || 0}
                    </div>
                    <div className="flex items-center gap-1">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                        </svg>
                        {review.comments_count || 0}
                    </div>
                </div>
                <Link
                    to={`/profile/${review.username}/reviews/${review.id}`}
                    className={`text-xs font-black uppercase tracking-wider text-action hover:text-action-hover rounded-sm transition-colors ${focusClasses}`}
                >
                    Read Full Review
                </Link>
            </div>
        </div>
    );
};

export default ReviewPreviewCard;