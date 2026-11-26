import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from '../api/axios';
import { getAvatarUrl } from '../utils/avatar';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import { Bell, Check, Loader2 } from 'lucide-react';
import usePageTitle from '../hooks/usePageTitle';
import SteamIcon from '../assets/steam-icon.svg?react';

const focusClasses = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus';

const relativeTime = (dateStr) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60_000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
};

const notifMessage = (notif) => {
    const actor = notif.actor_username || notif.metadata?.actor_username || 'Someone';
    const colName = notif.metadata?.collection_name || 'your collection';
    const gameName = notif.metadata?.game_name || notif.metadata?.gameName || 'a game';

    if (notif.type === 'LIKED_COLLECTION') {
        return <><span className="font-semibold text-ink-primary">@{actor}</span>{' liked your collection '}<span className="italic">«{colName}»</span></>;
    }
    if (notif.type === 'COMMENTED_COLLECTION') {
        const preview = notif.metadata?.comment_preview;
        return <><span className="font-semibold text-ink-primary">@{actor}</span>{' commented on '}<span className="italic">«{colName}»</span>{preview ? <><br /><span className="text-ink-muted text-sm">"{preview}"</span></> : null}</>;
    }
    if (notif.type === 'like_review') {
        return <><span className="font-semibold text-ink-primary">@{actor}</span>{' liked your review for '}<span className="italic">«{gameName}»</span></>;
    }
    if (notif.type === 'comment_review') {
        return <><span className="font-semibold text-ink-primary">@{actor}</span>{' commented on your review for '}<span className="italic">«{gameName}»</span></>;
    }
    if (notif.type === 'NEW_FOLLOWER') {
        return <><span className="font-semibold text-ink-primary">@{actor}</span>{' started following you'}</>;
    }
    if (notif.type === 'STEAM_WISHLIST_SALE') {
        const discount = notif.metadata?.discount_percent;
        const finalPrice = notif.metadata?.final_formatted;
        const initialPrice = notif.metadata?.initial_formatted;
        return (
            <>
                <span className="font-semibold text-ink-primary">{gameName}</span>
                {' from your wishlist is '}
                <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold text-xs">
                    -{discount}% off
                </span>
                {' on Steam'}
                {finalPrice ? (
                    <span className="text-ink-secondary">
                        {' ('}
                        {initialPrice && (
                            <span className="line-through text-ink-muted mr-1">{initialPrice}</span>
                        )}
                        <span className="font-semibold text-status-success">{finalPrice}</span>
                        {')'}
                    </span>
                ) : null}
            </>
        );
    }
    return 'New notification';
};

const Notifications = () => {
    const { isAuthenticated } = useAuth();
    const navigate = useNavigate();
    usePageTitle('Notifications');

    const [notifications, setNotifications] = useState([]);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [isPaginating, setIsPaginating] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);
    const [isMarkingAll, setIsMarkingAll] = useState(false);

    const LIMIT = 20;

    const fetchNotifications = useCallback(async (currentPage, isLoadMore = false) => {
        try {
            if (!isLoadMore) setIsLoading(true);
            else setIsPaginating(true);

            const res = await axios.get(`/notifications?page=${currentPage}&limit=${LIMIT}`);
            const data = res.data;

            if (isLoadMore) {
                setNotifications(prev => [...prev, ...data.notifications]);
            } else {
                setNotifications(data.notifications);
            }

            setHasMore(data.hasMore);
            setUnreadCount(data.unreadCount);

        } catch (error) {
            console.error('Error fetching notifications:', error);
        } finally {
            setIsLoading(false);
            setIsPaginating(false);
        }
    }, []);

    useEffect(() => {
        if (!isAuthenticated) return;
        fetchNotifications(1);
    }, [isAuthenticated, fetchNotifications]);

    const handleLoadMore = () => {
        if (!hasMore || isPaginating) return;
        const nextPage = page + 1;
        setPage(nextPage);
        fetchNotifications(nextPage, true);
    };

    const handleMarkAllRead = async () => {
        if (unreadCount === 0 || isMarkingAll) return;
        try {
            setIsMarkingAll(true);
            await axios.put('/notifications/read');
            setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
            setUnreadCount(0);
        } catch (error) {
            console.error('Error marking all as read:', error);
        } finally {
            setIsMarkingAll(false);
        }
    };

    const handleNotificationClick = async (notif) => {
        // Mark as read locally and on server if unread
        if (!notif.is_read) {
            try {
                await axios.put(`/notifications/${notif.id}/read`);
                setNotifications(prev => prev.map(n => n.id === notif.id ? { ...n, is_read: true } : n));
                setUnreadCount(prev => Math.max(0, prev - 1));
            } catch (error) {
                console.error('Error marking one as read:', error);
            }
        }

        // Navigate
        if (notif.type === 'NEW_FOLLOWER') {
            navigate(`/profile/${notif.actor_username}`);
            return;
        }

        const isCollection = notif.type.includes('COLLECTION');
        const target = isCollection
            ? `/collections/${notif.entity_id}`
            : `/game/${notif.metadata?.game_slug || notif.metadata?.gameId || notif.entity_id}`;

        navigate(target);
    };

    if (!isAuthenticated) {
        return (
            <div className="min-h-screen bg-surface-canvas">
                <Navbar />
                <div className="flex justify-center items-center h-[60vh]">
                    <p className="text-ink-secondary">Please log in to view notifications.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-surface-canvas font-sans text-ink-secondary">
            <Navbar />

            <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 pt-24">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 pb-4 border-b border-line-subtle gap-4">
                    <div className="flex items-center gap-3">
                        <div className="p-3 bg-surface-card rounded-xl border border-line-subtle">
                            <Bell className="w-6 h-6 text-selection" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-ink-primary">Notifications</h1>
                            <p className="text-ink-secondary text-sm mt-1">
                                {unreadCount > 0 ? `You have ${unreadCount} unread notification${unreadCount !== 1 ? 's' : ''}` : 'You are all caught up!'}
                            </p>
                        </div>
                    </div>

                    {unreadCount > 0 && (
                        <button
                            type="button"
                            onClick={handleMarkAllRead}
                            disabled={isMarkingAll}
                            className={`flex items-center justify-center gap-2 px-4 py-2 bg-surface-elevated hover:bg-surface-hover border border-line hover:border-line-strong text-ink-primary text-sm font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${focusClasses}`}
                        >
                            {isMarkingAll ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                            Mark all as read
                        </button>
                    )}
                </div>

                {/* Content */}
                <div className="space-y-4">
                    {isLoading ? (
                        <div className="flex justify-center py-12">
                            <Loader2 className="w-8 h-8 text-selection animate-spin" />
                        </div>
                    ) : notifications.length === 0 ? (
                        <div className="text-center py-16 bg-surface-card rounded-2xl border border-line-subtle">
                            <Bell className="w-12 h-12 text-ink-muted mx-auto mb-4" />
                            <h3 className="text-xl font-semibold text-ink-primary mb-2">No notifications yet</h3>
                            <p className="text-ink-secondary">When someone interacts with your activity, it will appear here.</p>
                        </div>
                    ) : (
                        <>
                            <div className="bg-surface-card rounded-2xl border border-line-subtle overflow-hidden divide-y divide-line-subtle shadow-lg shadow-black/40">
                                {notifications.map(notif => (
                                    <div
                                        key={notif.id}
                                        role="button"
                                        tabIndex={0}
                                        onClick={() => handleNotificationClick(notif)}
                                        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleNotificationClick(notif); } }}
                                        className={`p-4 sm:p-5 flex items-start gap-4 transition-colors cursor-pointer hover:bg-surface-hover ${focusClasses} ${!notif.is_read ? 'bg-selection-bg' : ''
                                            }`}
                                    >
                                        <div className="relative flex-shrink-0">
                                            {notif.type === 'STEAM_WISHLIST_SALE' ? (
                                                <div
                                                    className={`w-12 h-12 rounded-full bg-surface-deep flex items-center justify-center transition-colors ${!notif.is_read
                                                        ? 'ring-2 ring-selection ring-offset-2 ring-offset-surface-card'
                                                        : 'border border-[#00adee]/40'
                                                        }`}
                                                >
                                                    <SteamIcon className="w-6 h-6 fill-[#00adee]" />
                                                </div>
                                            ) : (
                                                <img
                                                    src={getAvatarUrl({
                                                        avatar_url: notif.actor_avatar_url,
                                                        avatar_static_url: notif.actor_avatar_static_url
                                                    }, { animated: false })}
                                                    alt={notif.actor_username}
                                                    className={`w-12 h-12 rounded-full object-cover transition-colors ${!notif.is_read ? 'ring-2 ring-selection ring-offset-2 ring-offset-surface-card' : 'border border-line'}`}
                                                    onError={(e) => { e.target.src = 'https://ui-avatars.com/api/?name=' + notif.actor_username + '&background=random' }}
                                                />
                                            )}
                                            {!notif.is_read && (
                                                <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-selection border-2 border-surface-card rounded-full"></span>
                                            )}
                                        </div>

                                        <div className="flex-1 min-w-0 flex flex-col justify-center min-h-[48px]">
                                            <p className="text-ink-secondary text-base leading-snug break-words pr-2">
                                                {notifMessage(notif)}
                                            </p>
                                            <span className="text-ink-muted text-xs mt-1.5 font-medium">
                                                {relativeTime(notif.created_at)}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Pagination */}
                            {hasMore && (
                                <div className="flex justify-center pt-6 pb-12">
                                    <button
                                        type="button"
                                        onClick={handleLoadMore}
                                        disabled={isPaginating}
                                        className={`px-6 py-2.5 bg-surface-elevated hover:bg-surface-hover border border-line hover:border-line-strong text-ink-primary font-medium rounded-full transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${focusClasses}`}
                                    >
                                        {isPaginating && <Loader2 className="w-4 h-4 animate-spin text-selection" />}
                                        {isPaginating ? 'Loading...' : 'Load More'}
                                    </button>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
            <Footer />
        </div>
    );
};

export default Notifications;