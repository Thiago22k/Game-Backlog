import React from 'react';
import { Star, Check, Play, ShoppingCart, Trash2, Library, Archive, Gamepad2, Plus, ArrowRight, Heart, MessageSquare, UserPlus } from 'lucide-react';
import { Link } from 'react-router-dom';

const STATUS_CONFIG = {
    completed: { label: 'completed', Icon: Check, color: 'text-status-success', bg: 'bg-emerald-500/15' },
    playing: { label: 'started playing', Icon: Play, color: 'text-blue-400', bg: 'bg-blue-500/15' },
    wishlist: { label: 'wishlisted', Icon: ShoppingCart, color: 'text-cyan-400', bg: 'bg-cyan-500/15' },
    backlog: { label: 'added to backlog', Icon: Archive, color: 'text-purple-400', bg: 'bg-purple-500/15' },
    dropped: { label: 'dropped', Icon: Trash2, color: 'text-rose-400', bg: 'bg-rose-500/15' }
};

const ActivityItem = ({ activity, username }) => {
    const { action_type, entity_type, metadata, created_at } = activity;
    const timeAgo = formatTimeAgo(created_at ? new Date(created_at) : new Date());

    const rowClasses = "flex gap-4 p-4 hover:bg-surface-hover transition-colors border-b border-line-subtle last:border-0";
    const linkClasses = "font-bold text-action hover:text-action-hover hover:underline rounded-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus";

    // Render helpers based on action type
    if (action_type === 'ADDED_GAME' || action_type === 'STATUS_CHANGED') {
        const status = metadata.new_status || metadata.status;
        const config = STATUS_CONFIG[status] || STATUS_CONFIG.backlog;
        const Icon = config.Icon;

        return (
            <div className={`${rowClasses} items-center`}>
                <div className={`shrink-0 p-3 rounded-xl ${config.bg}`}>
                    <Icon className={config.color} size={20} />
                </div>
                <div className="flex-1 min-w-0">
                    <p className="text-sm text-ink-secondary break-words whitespace-normal">
                        <span className="font-semibold text-ink-primary">{username}</span> {config.label}{" "}
                        <Link to={`/game/${metadata.game_name?.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`} className={linkClasses}>
                            {metadata.game_name}
                        </Link>
                    </p>
                    <span className="text-xs text-ink-muted mt-1 block">{timeAgo}</span>
                </div>
            </div>
        );
    }

    if (action_type === 'RATED_GAME') {
        return (
            <div className={`${rowClasses} items-center`}>
                <div className="shrink-0 p-3 rounded-xl bg-amber-500/15">
                    <Star className="text-amber-400 fill-amber-400" size={20} />
                </div>
                <div className="flex-1 min-w-0">
                    <p className="text-sm text-ink-secondary break-words whitespace-normal">
                        <span className="font-semibold text-ink-primary">{username}</span> rated{" "}
                        <Link to={`/game/${metadata.game_name?.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`} className={linkClasses}>
                            {metadata.game_name}
                        </Link>
                        {" "}<span className="text-ink-primary font-mono bg-surface-elevated px-1.5 py-0.5 rounded">{metadata.new_rating}/5</span>
                    </p>
                    <span className="text-xs text-ink-muted mt-1 block">{timeAgo}</span>
                </div>
            </div>
        );
    }

    if (action_type === 'CREATED_COLLECTION') {
        const isPublic = metadata.is_public !== false;
        return (
            <div className={`${rowClasses} items-center`}>
                <div className="shrink-0 p-3 rounded-xl bg-action-subtle">
                    <Library className="text-action" size={20} />
                </div>
                <div className="flex-1 min-w-0">
                    <p className="text-sm text-ink-secondary break-words whitespace-normal">
                        <span className="font-semibold text-ink-primary">{username}</span> created a new {isPublic ? 'public' : 'private'} collection:{" "}
                        <Link to={`/collections/${activity.entity_id}`} className={linkClasses}>
                            {metadata.collection_name}
                        </Link>
                    </p>
                    <span className="text-xs text-ink-muted mt-1 block">{timeAgo}</span>
                </div>
            </div>
        );
    }

    if (action_type === 'LIKED_GAME') {
        return (
            <div className={`${rowClasses} items-center`}>
                <div className="shrink-0 p-3 rounded-xl bg-pink-500/15">
                    <Heart className="text-pink-400 fill-pink-400" size={20} />
                </div>
                <div className="flex-1 min-w-0">
                    <p className="text-sm text-ink-secondary break-words whitespace-normal">
                        <span className="font-semibold text-ink-primary">{username}</span> liked{" "}
                        <Link to={`/game/${metadata.game_name?.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`} className={linkClasses}>
                            {metadata.game_name}
                        </Link>
                    </p>
                    <span className="text-xs text-ink-muted mt-1 block">{timeAgo}</span>
                </div>
            </div>
        );
    }

    if (action_type === 'LIKED_COLLECTION') {
        return (
            <div className={`${rowClasses} items-center`}>
                <div className="shrink-0 p-3 rounded-xl bg-pink-500/15">
                    <Heart className="text-pink-400 fill-pink-400" size={20} />
                </div>
                <div className="flex-1 min-w-0">
                    <p className="text-sm text-ink-secondary break-words whitespace-normal">
                        <span className="font-semibold text-ink-primary">{username}</span> liked the collection:{" "}
                        <Link to={`/collections/${activity.entity_id}`} className={linkClasses}>
                            {metadata.collection_name}
                        </Link>
                    </p>
                    <span className="text-xs text-ink-muted mt-1 block">{timeAgo}</span>
                </div>
            </div>
        );
    }

    if (action_type === 'COMMENTED_COLLECTION') {
        return (
            <div className={rowClasses}>
                <div className="shrink-0 p-3 rounded-xl bg-cyan-500/15 h-fit">
                    <MessageSquare className="text-cyan-400" size={20} />
                </div>
                <div className="flex-1 min-w-0">
                    <p className="text-sm text-ink-secondary break-words whitespace-normal">
                        <span className="font-semibold text-ink-primary">{username}</span> commented on:{" "}
                        <Link to={`/collections/${activity.entity_id}`} className={linkClasses}>
                            {metadata.collection_name}
                        </Link>
                    </p>
                    {metadata.comment_preview && (
                        <div className="mt-2 bg-surface-deep p-3 rounded-lg border border-line-subtle">
                            <p className="text-sm text-ink-secondary italic">"{metadata.comment_preview}"</p>
                        </div>
                    )}
                    <span className="text-xs text-ink-muted mt-2 block">{timeAgo}</span>
                </div>
            </div>
        );
    }

    if (action_type === 'CREATE_REVIEW' || action_type === 'UPDATE_REVIEW') {
        return (
            <div className={rowClasses}>
                <div className="shrink-0 p-3 rounded-xl bg-action-subtle h-fit">
                    <MessageSquare className="text-action" size={20} />
                </div>
                <div className="flex-1 min-w-0">
                    <p className="text-sm text-ink-secondary break-words whitespace-normal">
                        <span className="font-semibold text-ink-primary">{username}</span> {action_type === 'CREATE_REVIEW' ? 'wrote' : 'updated'} a review for{" "}
                        <Link to={`/game/${metadata.game_name?.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`} className={linkClasses}>
                            {metadata.game_name}
                        </Link>
                        {" "}<span className="text-ink-primary font-mono bg-surface-elevated px-1.5 py-0.5 rounded">{metadata.rating}/5</span>
                    </p>
                    {metadata.review_preview && (
                        <div className="mt-2 bg-surface-deep p-3 rounded-lg border border-line-subtle">
                            <p className="text-sm text-ink-secondary italic">"{metadata.review_preview}"</p>
                        </div>
                    )}
                    <span className="text-xs text-ink-muted mt-2 block">{timeAgo}</span>
                </div>
            </div>
        );
    }

    if (action_type === 'STARTED_FOLLOWING') {
        return (
            <div className={`${rowClasses} items-center`}>
                <div className="shrink-0 p-3 rounded-xl bg-teal-500/15">
                    <UserPlus className="text-teal-400" size={20} />
                </div>
                <div className="flex-1 min-w-0">
                    <p className="text-sm text-ink-secondary break-words whitespace-normal">
                        <span className="font-semibold text-ink-primary">{username}</span> started following{" "}
                        <Link to={`/profile/${metadata.target_username}`} className={linkClasses}>
                            {metadata.target_username}
                        </Link>
                    </p>
                    <span className="text-xs text-ink-muted mt-1 block">{timeAgo}</span>
                </div>
            </div>
        );
    }

    return null;
};

// Main Feed Component
const ActivityFeed = ({ activities, username, loading, isOwner }) => {
    if (loading) {
        return (
            <div className="bg-surface-card rounded-xl border border-line p-6 shadow-xl shadow-black/40 animate-pulse">
                <div className="h-6 w-1/3 bg-surface-elevated rounded mb-6"></div>
                {[1, 2, 3].map((i) => (
                    <div key={i} className="flex gap-4 mb-4">
                        <div className="w-12 h-12 bg-surface-elevated rounded-xl shrink-0"></div>
                        <div className="flex-1 space-y-2 py-1">
                            <div className="h-4 bg-surface-elevated rounded w-3/4"></div>
                            <div className="h-3 bg-surface-deep rounded w-1/4"></div>
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    if (!activities || activities.length === 0) {
        return (
            <div className="bg-surface-card rounded-xl p-8 text-center">
                <div className="w-16 h-16 bg-surface-elevated rounded-full flex items-center justify-center mx-auto mb-4">
                    <Gamepad2 className="text-ink-muted" size={32} />
                </div>
                <h3 className="text-lg font-bold text-ink-primary mb-2">No Recent Activity</h3>
                <p className="text-ink-secondary text-sm">
                    {isOwner
                        ? "You haven't added any games or created collections recently."
                        : `${username} hasn't added any games or created collections recently.`}
                </p>
                {isOwner && (
                    <Link
                        to="/explore"
                        className="mt-6 px-6 py-2 bg-action hover:bg-action-hover active:bg-action-active text-action-ink rounded-lg font-semibold transition-all inline-flex items-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                    >
                        Explore Games
                    </Link>
                )}
            </div>
        );
    }

    return (
        <div className="bg-surface-card rounded-xl shadow-xl shadow-black/40 overflow-hidden flex flex-col">
            <div className="p-5 border-b border-line-subtle bg-surface-elevated">
                <h3 className="text-lg font-bold text-ink-primary flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-status-success shadow-[0_0_8px_rgba(77,212,172,0.6)]" />
                    Activity Feed
                </h3>
            </div>

            <div className="flex flex-col max-h-[500px] overflow-y-auto custom-scrollbar overflow-x-hidden">
                {activities.map(activity => (
                    <ActivityItem key={activity.id} activity={activity} username={username} />
                ))}
            </div>
        </div>
    );
};

// Utility to format "time ago"
function formatTimeAgo(date) {
    const seconds = Math.floor((new Date() - date) / 1000);
    const intervals = [
        { label: 'year', seconds: 31536000 },
        { label: 'month', seconds: 2592000 },
        { label: 'day', seconds: 86400 },
        { label: 'hour', seconds: 3600 },
        { label: 'minute', seconds: 60 }
    ];

    for (const interval of intervals) {
        const count = Math.floor(seconds / interval.seconds);
        if (count >= 1) {
            return `${count} ${interval.label}${count !== 1 ? 's' : ''} ago`;
        }
    }
    return 'just now';
}

export default ActivityFeed;