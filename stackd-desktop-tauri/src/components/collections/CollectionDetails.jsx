import { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import { useParams, useNavigate, Link, useLocation } from 'react-router-dom';
import {
    ArrowLeft,
    Edit3,
    Heart,
    Share2,
    Trash2,
    Gamepad2,
    Lock,
    Globe,
    Flag,
    CheckCircle2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useCollections } from '../../hooks/useCollections';
import { useGames } from '../../hooks/useGames';
import { useAuth } from '../../context/AuthContext';
import Navbar from '../layout/Navbar';
import Footer from '../layout/Footer';
import InteractiveGameCard from '../../components/games/InteractiveGameCard';
import AnticipatedGameCard from '../../components/games/AnticipatedGameCard';
import usePageTitle from '../../hooks/usePageTitle';
import NotFound from '../../pages/NotFound';
import ConfirmModal from '../common/ConfirmModal';
import ReportModal from '../common/ReportModal';
import UserInlineBadges from '../common/UserInlineBadges';
import { getAvatarUrl } from '../../utils/avatar';
import axios from '../../api/axios';

const CollectionDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const { user } = useAuth();
    const { getCollectionDetails, toggleLike, getComments, addComment, deleteComment } = useCollections();
    const { addGame, updateGame, deleteGame, getUserGames, userGames } = useGames();
    const gridRef = useRef(null);

    const [collection, setCollection] = useState(null);
    const [collectionGames, setCollectionGames] = useState([]);

    usePageTitle(collection?.title);
    const userGamesRef = useRef(userGames);
    useEffect(() => { userGamesRef.current = userGames; }, [userGames]);

    const [likesCount, setLikesCount] = useState(0);
    const [isLiked, setIsLiked] = useState(false);
    const [isPrivateError, setIsPrivateError] = useState(false);
    const [notFound, setNotFound] = useState(false);

    // Comentarios
    const [comments, setComments] = useState([]);
    const [newComment, setNewComment] = useState('');
    const [isSubmittingComment, setIsSubmittingComment] = useState(false);

    // Paginación
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 12;

    // Report Modals State
    const [isReportModalOpen, setIsReportModalOpen] = useState(false);
    const [reportType, setReportType] = useState('collection');
    const [reportItemId, setReportItemId] = useState(null);
    const [reportReason, setReportReason] = useState('');
    const [reportDetails, setReportDetails] = useState('');
    const [isSubmittingReport, setIsSubmittingReport] = useState(false);

    // Confirm Modal State
    const [confirmModal, setConfirmModal] = useState({
        isOpen: false,
        title: '',
        message: '',
        onConfirm: () => { },
        variant: 'default',
        isLoading: false
    });

    const focusClasses = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus';

    useEffect(() => {
        const fetchDetails = async () => {
            const [result, userGamesResult] = await Promise.all([
                getCollectionDetails(id),
                user ? getUserGames() : Promise.resolve({ success: false, data: [] })
            ]);

            if (result.success && result.data) {
                setCollection(result.data);

                const userGamesData = userGamesResult.success ? userGamesResult.data : [];
                userGamesRef.current = userGamesData;

                if (result.data.games) {
                    const mergedGames = result.data.games.map(cg => {
                        const userGameInfo = userGamesData.find(ug => ug.igdb_game_id === cg.igdb_game_id);
                        return {
                            ...cg,
                            game_details: {
                                ...cg.game_details,
                                status: userGameInfo?.status ?? null,
                                user_rating: userGameInfo?.rating ?? 0
                            }
                        };
                    });
                    setCollectionGames(mergedGames);
                }

                setLikesCount(result.data.likes_count || 0);
                setIsLiked(result.data.user_has_liked || false);

                const commentsRes = await getComments(id);
                if (commentsRes.success) {
                    setComments(commentsRes.data || []);
                }
            } else {
                if (result.error?.includes('permiso')) {
                    setIsPrivateError(true);
                } else {
                    setNotFound(true);
                }
            }
        };

        fetchDetails();
    }, [id, getCollectionDetails, getComments, navigate, user, getUserGames]);

    // Arte de fondo atmosférico derivado de los juegos de la colección
    const heroBackdrop = useMemo(() => {
        if (!collectionGames || collectionGames.length === 0) return null;

        for (const cg of collectionGames) {
            const gd = cg.game_details;
            const imgId =
                gd?.screenshots?.[0]?.image_id ||
                gd?.artworks?.[0]?.image_id ||
                gd?.cover?.image_id;
            if (imgId) {
                return `https://images.igdb.com/igdb/image/upload/t_1080p/${imgId}.jpg`;
            }
        }
        return null;
    }, [collectionGames]);

    // Progreso del usuario autenticado dentro de esta colección
    const userProgress = useMemo(() => {
        if (!user || !collectionGames || collectionGames.length === 0) return null;
        const tracked = collectionGames.filter((cg) => cg.game_details?.status).length;
        const completed = collectionGames.filter((cg) => cg.game_details?.status === 'completed').length;
        return {
            tracked,
            completed,
            total: collectionGames.length,
        };
    }, [user, collectionGames]);

    const totalPages = useMemo(() => {
        if (!collectionGames) return 0;
        return Math.ceil(collectionGames.length / itemsPerPage);
    }, [collectionGames]);

    const paginatedGames = useMemo(() => {
        if (!collectionGames) return [];
        const startIndex = (currentPage - 1) * itemsPerPage;
        return collectionGames.slice(startIndex, startIndex + itemsPerPage);
    }, [collectionGames, currentPage]);

    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= totalPages) {
            setCurrentPage(newPage);
        }
    };

    useEffect(() => {
        if (gridRef.current && currentPage > 1) {
            gridRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }, [currentPage]);

    const STATUS_LABELS = {
        completed: 'Completed',
        playing: 'Playing',
        wishlist: 'Wishlist',
        backlog: 'Backlog',
        dropped: 'Dropped',
    };

    const updateCollectionGame = (gameId, patch) => {
        setCollectionGames(prev => prev.map(cg => {
            if (cg.igdb_game_id === gameId) {
                return {
                    ...cg,
                    game_details: { ...cg.game_details, ...patch }
                };
            }
            return cg;
        }));
    };

    const handleWishlistToggle = useCallback(async (gameId, newStatus) => {
        if (!user) return;

        const existingGame = userGamesRef.current.find((g) => g.igdb_game_id === gameId);

        if (newStatus === null && existingGame) {
            const result = await deleteGame(gameId);
            if (result.success) {
                toast.success('Removed from your wishlist');
                updateCollectionGame(gameId, { status: null, user_rating: 0 });
            } else {
                toast.error('Error removing from your wishlist');
            }
        } else if (newStatus === 'wishlist') {
            const result = await addGame(gameId, 'wishlist');
            if (result.success) {
                toast.success('Added to your wishlist!');
                updateCollectionGame(gameId, { status: 'wishlist', user_rating: 0 });
            } else {
                toast.error('Error adding to your wishlist');
            }
        }
    }, [user, addGame, deleteGame]);

    const handleStatusChange = async (gameId, newStatus, currentRating = 0) => {
        if (!user) return;

        const existingGame = userGamesRef.current.find((g) => g.igdb_game_id === gameId);
        const validRating = currentRating >= 1 && currentRating <= 5 ? currentRating : null;

        if (newStatus === null) {
            if (!existingGame) return;
            const result = await deleteGame(gameId);
            if (result.success) {
                toast.success('Game removed from your list');
                updateCollectionGame(gameId, { status: null, user_rating: 0 });
            } else {
                toast.error('Error deleting the game');
            }
            return;
        }

        if (existingGame) {
            const result = await updateGame(gameId, newStatus, validRating ?? existingGame.rating);
            if (result.success) {
                toast.success(`Status changed to "${STATUS_LABELS[newStatus] || newStatus}"`);
                updateCollectionGame(gameId, {
                    status: newStatus,
                    user_rating: validRating ?? undefined,
                });
            } else {
                toast.error('Error updating status');
            }
        } else {
            const result = await addGame(gameId, newStatus, validRating);
            if (result.success) {
                toast.success(
                    `Added as "${STATUS_LABELS[newStatus]}"! Now you can rate it`,
                    { duration: 4000 }
                );
                updateCollectionGame(gameId, { status: newStatus, user_rating: validRating ?? 0 });
            } else {
                toast.error('Error adding game');
            }
        }
    };

    const handleRatingChange = async (gameId, rating) => {
        if (!user) return;
        const existingGame = userGamesRef.current.find((g) => g.igdb_game_id === gameId);
        if (!existingGame) {
            toast.error('First add the game to your list');
            return;
        }

        const result = await updateGame(gameId, existingGame.status, rating);
        if (result.success) {
            toast.success(`Saved rating: ${rating}`);
            updateCollectionGame(gameId, { user_rating: rating });
        } else {
            toast.error('Error saving rating');
        }
    };

    const handleToggleLike = async () => {
        if (!user) {
            toast.error('Log in to like collections');
            return;
        }

        setIsLiked(!isLiked);
        setLikesCount(prev => isLiked ? prev - 1 : prev + 1);

        const result = await toggleLike(id);
        if (!result.success) {
            setIsLiked(isLiked);
            setLikesCount(prev => isLiked ? prev + 1 : prev - 1);
            toast.error('Failed to update like status');
        } else {
            setIsLiked(result.data.liked);
            setLikesCount(result.data.likes_count);
        }
    };

    const handleShare = () => {
        navigator.clipboard.writeText(window.location.href);
        toast.success('Link copied to clipboard!');
    };

    const handleReport = (type, itemId = null) => {
        setReportType(type);
        setReportItemId(itemId);
        setIsReportModalOpen(true);
    };

    const handleSubmitReport = async (submitReason, submitDetails) => {
        if (!submitReason) {
            toast.error('Please select a reason');
            return;
        }

        setIsSubmittingReport(true);

        try {
            if (reportType === 'collection') {
                await axios.post(`/collections/${id}/report`, {
                    reason: submitReason,
                    details: submitDetails
                });
            } else if (reportType === 'comment') {
                await axios.post(`/collections/comments/${reportItemId}/report`, {
                    reason: submitReason,
                    details: submitDetails
                });
            }

            toast.success(`Report for ${reportType} submitted successfully. Thank you!`, {
                duration: 5000,
                icon: '✅'
            });

            setIsReportModalOpen(false);
            setReportReason('');
            setReportDetails('');
            setReportItemId(null);
        } catch (error) {
            toast.error(error.response?.data?.error || `Failed to submit report for ${reportType}`);
        } finally {
            setIsSubmittingReport(false);
        }
    };

    const handleAddComment = async (e) => {
        e.preventDefault();
        if (!newComment.trim() || !user) return;

        setIsSubmittingComment(true);
        const result = await addComment(id, newComment);

        if (result.success) {
            setComments([result.data, ...comments]);
            setNewComment('');
            toast.success('Comment added');
        } else {
            toast.error(result.error || 'Failed to add comment');
        }
        setIsSubmittingComment(false);
    };

    const handleDeleteComment = async (commentId) => {
        setConfirmModal({
            isOpen: true,
            title: 'Delete Comment',
            message: 'Are you sure you want to delete this comment? This action cannot be undone.',
            variant: 'default',
            onConfirm: async () => {
                setConfirmModal(prev => ({ ...prev, isLoading: true }));
                const result = await deleteComment(id, commentId);
                if (result.success) {
                    setComments(prev => prev.filter(c => c.id !== commentId));
                    toast.success('Comment deleted');
                } else {
                    toast.error(result.error || 'Failed to delete comment');
                }
                setConfirmModal({ isOpen: false, title: '', message: '', onConfirm: () => { }, variant: 'default', isLoading: false });
            }
        });
    };

    if (!collection && !isPrivateError && !notFound) {
        return (
            <div className="min-h-screen bg-surface-canvas">
                <Navbar />
                <div className="flex h-[calc(100vh-64px)] items-center justify-center">
                    <div className="h-10 w-10 animate-spin rounded-full border-b-2 border-selection" />
                </div>
                <Footer />
            </div>
        );
    }

    if (isPrivateError) {
        return (
            <div className="min-h-screen bg-surface-canvas flex flex-col">
                <Navbar />
                <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-8 pt-32 sm:px-6 lg:px-8">
                    <button
                        type="button"
                        onClick={() => navigate(-1)}
                        className={`mb-6 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-surface-card px-3.5 py-2 text-xs font-black uppercase tracking-widest text-ink-secondary shadow-md shadow-black/30 transition-all hover:bg-surface-hover hover:text-ink-primary ${focusClasses}`}
                    >
                        <ArrowLeft size={15} />
                        Back
                    </button>
                    <div className="mt-4 rounded-2xl bg-surface-card p-6 shadow-md shadow-black/30">
                        <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-line-subtle py-20 px-4 text-center">
                            <div className="mb-5 rounded-2xl bg-surface-deep p-4">
                                <Lock className="text-selection" size={40} strokeWidth={1.75} />
                            </div>
                            <h3 className="mb-2 text-2xl font-black tracking-tight text-ink-primary">
                                Private Collection
                            </h3>
                            <p className="max-w-md text-sm text-ink-secondary">
                                The creator has chosen to keep this collection private.
                            </p>
                        </div>
                    </div>
                </main>
                <Footer />
            </div>
        );
    }

    if (notFound) return <NotFound />;

    const isOwner = user && user.id === collection.user_id;
    const creatorName = isOwner ? user.username : collection.creator_username;
    const creatorAvatar = isOwner
        ? user
        : {
            avatar_url: collection.creator_avatar_url,
            avatar_static_url: collection.creator_avatar_static_url,
        };

    return (
        <div className="min-h-screen bg-surface-canvas flex flex-col">
            <Navbar />

            {/* Atmospheric Hero Backdrop */}
            <div className="relative w-full overflow-hidden">
                {heroBackdrop ? (
                    <div
                        className="pointer-events-none absolute inset-0 h-[420px] bg-cover bg-center opacity-25 blur-sm scale-105"
                        style={{ backgroundImage: `url(${heroBackdrop})` }}
                    />
                ) : (
                    <div
                        className="pointer-events-none absolute inset-0 h-[360px] opacity-80"
                        style={{
                            background:
                                'radial-gradient(60% 70% at 15% 15%, rgba(139, 124, 246, 0.14) 0%, transparent 70%), radial-gradient(50% 60% at 85% 20%, rgba(255, 222, 89, 0.08) 0%, transparent 70%)',
                        }}
                    />
                )}
                <div className="pointer-events-none absolute inset-x-0 top-0 h-[430px] bg-gradient-to-b from-surface-canvas/55 via-surface-canvas/85 to-surface-canvas" />

                <div className="relative z-10 mx-auto max-w-7xl px-4 pt-28 pb-6 sm:px-6 lg:px-8">
                    {/* Back Button */}
                    <button
                        type="button"
                        onClick={() => navigate(-1)}
                        className={`mb-6 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-surface-card/85 backdrop-blur-md px-3.5 py-2 text-xs font-black uppercase tracking-widest text-ink-secondary shadow-md shadow-black/30 transition-all duration-200 hover:-translate-y-0.5 hover:bg-surface-hover hover:text-ink-primary ${focusClasses}`}
                    >
                        <ArrowLeft size={15} />
                        Back
                    </button>

                    {/* Structured Collection Header Card */}
                    <div className="rounded-2xl bg-surface-card/90 backdrop-blur-md p-6 sm:p-8 shadow-xl shadow-black/40">
                        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
                            {/* Left: Identity, Title & Description */}
                            <div className="min-w-0 flex-1 max-w-3xl">
                                {/* Monochromatic Meta Eyebrow */}
                                <div className="mb-3 flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-surface-deep px-2.5 py-1 text-[10px] font-black text-ink-secondary">
                                        {collection.is_public === false ? (
                                            <>
                                                <Lock size={11} className="text-ink-muted" />
                                                Private
                                            </>
                                        ) : (
                                            <>
                                                <Globe size={11} className="text-ink-muted" />
                                                Public
                                            </>
                                        )}
                                    </span>

                                    <span>•</span>

                                    <span className="tabular-nums text-ink-secondary">
                                        {collection.games?.length || 0} {collection.games?.length === 1 ? 'Game' : 'Games'}
                                    </span>

                                    <span>•</span>

                                    <span>
                                        Updated {new Date(collection.updated_at).toLocaleDateString()}
                                    </span>
                                </div>

                                {/* Title */}
                                <h1 className="mb-4 text-balance text-3xl font-black tracking-tight text-ink-primary sm:text-4xl md:text-5xl">
                                    {collection.title}
                                </h1>

                                {/* Author + Equipped Badges */}
                                <div className="flex flex-wrap items-center gap-2.5">
                                    <Link
                                        to={`/profile/${creatorName}`}
                                        className={`inline-flex items-center text-base font-bold text-ink-primary transition-colors hover:text-action rounded-lg ${focusClasses}`}
                                    >
                                        <div className="mr-2.5 h-8 w-8 overflow-hidden rounded-full ring-1 ring-line-subtle bg-surface-deep">
                                            <img
                                                src={getAvatarUrl(creatorAvatar, { animated: false })}
                                                alt={creatorName}
                                                className="h-full w-full object-cover"
                                            />
                                        </div>
                                        <span>{creatorName}</span>
                                    </Link>
                                    <UserInlineBadges badges={collection.equipped_badges} max={3} fontSize={28} />
                                </div>

                                {/* Description */}
                                {collection.description ? (
                                    <p className="mt-4 text-sm sm:text-base leading-relaxed text-ink-secondary">
                                        {collection.description}
                                    </p>
                                ) : isOwner ? (
                                    <p className="mt-4 text-xs font-semibold italic text-ink-muted">
                                        No description yet — add context about what makes this collection special.
                                    </p>
                                ) : null}
                            </div>

                            {/* Right: Actions */}
                            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                                <button
                                    type="button"
                                    onClick={handleToggleLike}
                                    className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-black uppercase tracking-wider tabular-nums shadow-md shadow-black/30 transition-all duration-200 hover:-translate-y-0.5 ${focusClasses} ${isLiked
                                        ? 'bg-rose-500/15 text-rose-400 ring-1 ring-rose-500/40'
                                        : 'bg-surface-deep text-ink-primary hover:bg-surface-hover'
                                        }`}
                                >
                                    <Heart
                                        size={14}
                                        className={`transition-transform ${isLiked ? 'scale-110 fill-current' : ''}`}
                                    />
                                    {likesCount} {likesCount === 1 ? 'Like' : 'Likes'}
                                </button>

                                <button
                                    type="button"
                                    onClick={handleShare}
                                    className={`inline-flex cursor-pointer items-center gap-2 rounded-xl bg-surface-deep px-4 py-2.5 text-xs font-black uppercase tracking-wider text-ink-primary shadow-md shadow-black/30 transition-all duration-200 hover:-translate-y-0.5 hover:bg-surface-hover ${focusClasses}`}
                                >
                                    <Share2 size={14} />
                                    Share
                                </button>

                                {isOwner && (
                                    <Link
                                        to={`/collections/${collection.id}/edit`}
                                        state={{ from: location.pathname }}
                                        className={`inline-flex items-center gap-2 rounded-xl bg-action px-4 py-2.5 text-xs font-black uppercase tracking-wider text-action-ink shadow-md shadow-black/30 transition-all duration-200 hover:-translate-y-0.5 hover:bg-action-hover ${focusClasses}`}
                                    >
                                        <Edit3 size={14} />
                                        Edit
                                    </Link>
                                )}

                                {!isOwner && user && (
                                    <button
                                        type="button"
                                        onClick={() => handleReport('collection')}
                                        className={`inline-flex cursor-pointer items-center gap-2 rounded-xl bg-surface-deep px-3.5 py-2.5 text-xs font-black uppercase tracking-wider text-ink-muted shadow-md shadow-black/30 transition-all duration-200 hover:-translate-y-0.5 hover:bg-surface-hover hover:text-rose-400 ${focusClasses}`}
                                        title="Report Collection"
                                    >
                                        <Flag size={14} />
                                        Report
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-16 pt-4 sm:px-6 lg:px-8">
                {/* Games Grid */}
                <div className="mb-12" ref={gridRef}>
                    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                            <div className="rounded-xl bg-selection/15 p-2.5 shrink-0">
                                <Gamepad2 size={20} className="text-selection" />
                            </div>
                            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-ink-primary">
                                Games in this Collection
                            </h2>
                            {collectionGames && (
                                <span className="rounded-full bg-surface-card px-3 py-1 text-xs font-black tabular-nums text-ink-secondary shadow-sm">
                                    {collectionGames.length}
                                </span>
                            )}
                        </div>

                        {userProgress && (
                            <div className="inline-flex items-center gap-2 rounded-xl bg-surface-card px-3.5 py-2 text-xs font-bold text-ink-secondary shadow-md shadow-black/30">
                                <CheckCircle2 size={14} className="text-status-success shrink-0" />
                                <span className="tabular-nums">
                                    <strong className="text-ink-primary">{userProgress.tracked}</strong>/{userProgress.total} in your library
                                </span>
                                {userProgress.completed > 0 && (
                                    <>
                                        <span className="text-ink-muted">•</span>
                                        <span className="text-status-success font-black tabular-nums">
                                            {userProgress.completed} completed
                                        </span>
                                    </>
                                )}
                            </div>
                        )}
                    </div>

                    {collectionGames && collectionGames.length > 0 ? (
                        <>
                            <div className="mb-10 grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                                {paginatedGames.map((cg) => {
                                    const releaseDate = cg.game_details?.first_release_date
                                        ? new Date(cg.game_details.first_release_date * 1000)
                                        : null;

                                    const releaseThreshold = releaseDate
                                        ? new Date(releaseDate.getTime() + 24 * 60 * 60 * 1000)
                                        : null;
                                    const isUnreleased =
                                        !releaseThreshold || releaseThreshold > new Date();

                                    const mappedGame = {
                                        ...cg.game_details,
                                        id: cg.igdb_game_id,
                                        status: cg.game_details.status,
                                        user_rating: cg.game_details.user_rating,
                                    };

                                    return (
                                        <div key={cg.igdb_game_id} className="group relative h-full">
                                            {isUnreleased ? (
                                                <AnticipatedGameCard
                                                    game={mappedGame}
                                                    interactive={!!user}
                                                    showWishlistButton={!!user}
                                                    onWishlistToggle={handleWishlistToggle}
                                                />
                                            ) : (
                                                <InteractiveGameCard
                                                    game={mappedGame}
                                                    interactive={!!user}
                                                    showStatus={true}
                                                    onStatusChange={handleStatusChange}
                                                    onRatingChange={handleRatingChange}
                                                />
                                            )}
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Pagination Controls */}
                            {totalPages > 1 && (
                                <div className="mt-8 flex flex-wrap items-center justify-center gap-2 pb-6">
                                    <button
                                        type="button"
                                        onClick={() => handlePageChange(currentPage - 1)}
                                        disabled={currentPage === 1}
                                        className={`inline-flex items-center rounded-xl px-4 py-2 text-xs font-black uppercase tracking-wider shadow-md shadow-black/30 transition-all ${focusClasses} ${currentPage === 1
                                            ? 'cursor-not-allowed bg-surface-card/40 text-ink-muted'
                                            : 'cursor-pointer bg-surface-card text-ink-primary hover:-translate-y-0.5 hover:bg-surface-hover'
                                            }`}
                                    >
                                        Prev
                                    </button>

                                    <div className="mx-2 flex items-center gap-1.5">
                                        {Array.from({ length: totalPages }).map((_, idx) => {
                                            const pageNum = idx + 1;
                                            if (
                                                pageNum === 1 ||
                                                pageNum === totalPages ||
                                                (pageNum >= currentPage - 1 && pageNum <= currentPage + 1)
                                            ) {
                                                return (
                                                    <button
                                                        key={pageNum}
                                                        type="button"
                                                        onClick={() => handlePageChange(pageNum)}
                                                        className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl text-xs font-black tabular-nums shadow-md shadow-black/30 transition-all ${focusClasses} ${currentPage === pageNum
                                                            ? 'scale-105 bg-selection text-selection-ink'
                                                            : 'bg-surface-card text-ink-secondary hover:bg-surface-hover hover:text-ink-primary'
                                                            }`}
                                                    >
                                                        {pageNum}
                                                    </button>
                                                );
                                            } else if (
                                                pageNum === currentPage - 2 ||
                                                pageNum === currentPage + 2
                                            ) {
                                                return (
                                                    <span key={pageNum} className="px-1 text-ink-muted">
                                                        ...
                                                    </span>
                                                );
                                            }
                                            return null;
                                        })}
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => handlePageChange(currentPage + 1)}
                                        disabled={currentPage === totalPages}
                                        className={`inline-flex items-center rounded-xl px-4 py-2 text-xs font-black uppercase tracking-wider shadow-md shadow-black/30 transition-all ${focusClasses} ${currentPage === totalPages
                                            ? 'cursor-not-allowed bg-surface-card/40 text-ink-muted'
                                            : 'cursor-pointer bg-surface-card text-ink-primary hover:-translate-y-0.5 hover:bg-surface-hover'
                                            }`}
                                    >
                                        Next
                                    </button>
                                </div>
                            )}
                        </>
                    ) : (
                        <div className="rounded-2xl bg-surface-card p-6 shadow-md shadow-black/30">
                            <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-line-subtle py-14 px-4 text-center">
                                <Gamepad2 size={40} className="mb-3 text-ink-muted/40" />
                                <p className="text-xs font-black italic uppercase tracking-widest text-ink-muted mb-1.5">
                                    No games yet
                                </p>
                                <p className="text-xs text-ink-secondary">
                                    {isOwner
                                        ? "You haven't added any games to this collection yet. Click 'Edit' to start."
                                        : "The creator hasn't added any games to this collection yet."}
                                </p>
                            </div>
                        </div>
                    )}
                </div>

                {/* Comments Section */}
                <div className="rounded-2xl bg-surface-card p-6 md:p-8 shadow-md shadow-black/30">
                    <div className="mb-6 flex items-center gap-2.5">
                        <h2 className="text-base font-bold text-ink-primary">Comments</h2>
                        <span className="rounded-full bg-surface-deep px-2.5 py-0.5 text-xs font-black tabular-nums text-ink-secondary">
                            {comments.length}
                        </span>
                    </div>

                    {/* Add Comment Form */}
                    {user ? (
                        <form onSubmit={handleAddComment} className="mb-8">
                            <div className="flex items-start gap-4">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full ring-1 ring-line-subtle bg-surface-deep">
                                    <img
                                        src={getAvatarUrl(user, { animated: false })}
                                        alt="Avatar"
                                        className="h-full w-full object-cover"
                                    />
                                </div>
                                <div className="relative flex flex-1 flex-col overflow-hidden rounded-xl bg-surface-deep transition-all focus-within:ring-2 focus-within:ring-selection">
                                    <textarea
                                        value={newComment}
                                        onChange={(e) => setNewComment(e.target.value)}
                                        placeholder="Add a comment..."
                                        className="min-h-[96px] w-full resize-none bg-transparent px-4 py-3 text-sm text-ink-primary placeholder:text-ink-muted focus:outline-none"
                                    />
                                    <div className="flex justify-end bg-surface-elevated/40 px-4 py-2.5">
                                        <button
                                            type="submit"
                                            disabled={isSubmittingComment || !newComment.trim()}
                                            className={`cursor-pointer rounded-xl bg-action px-5 py-2 text-xs font-black uppercase tracking-wider text-action-ink transition-all duration-200 hover:-translate-y-0.5 hover:bg-action-hover active:bg-action-active disabled:cursor-not-allowed disabled:opacity-50 ${focusClasses}`}
                                        >
                                            {isSubmittingComment ? 'Posting...' : 'Post Comment'}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </form>
                    ) : (
                        <div className="mb-8 rounded-xl bg-surface-deep p-4 text-center">
                            <p className="text-xs font-semibold text-ink-secondary">
                                <Link
                                    to="/login"
                                    className="font-black uppercase tracking-wider text-action transition-colors hover:text-action-hover hover:underline"
                                >
                                    Log in
                                </Link>{' '}
                                to join the discussion.
                            </p>
                        </div>
                    )}

                    {/* Comments List */}
                    <div className="space-y-4">
                        {comments.length > 0 ? (
                            comments.map((comment) => (
                                <div key={comment.id} className="group flex gap-3.5">
                                    <Link
                                        to={`/profile/${comment.username}`}
                                        className={`flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full ring-1 ring-line-subtle bg-surface-deep transition-transform hover:scale-105 ${focusClasses}`}
                                    >
                                        <img
                                            src={getAvatarUrl(
                                                {
                                                    avatar_url: comment.avatar_url,
                                                    avatar_static_url: comment.avatar_static_url,
                                                },
                                                { animated: false }
                                            )}
                                            alt={comment.username}
                                            className="h-full w-full object-cover"
                                        />
                                    </Link>
                                    <div className="min-w-0 flex-1">
                                        <div className="relative rounded-xl rounded-tl-none bg-surface-deep p-4">
                                            <div className="mb-2 flex items-start justify-between gap-2">
                                                <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                                                    <Link
                                                        to={`/profile/${comment.username}`}
                                                        className={`font-bold text-sm text-ink-primary transition-colors hover:text-action truncate ${focusClasses}`}
                                                    >
                                                        {comment.username}
                                                    </Link>
                                                    <UserInlineBadges badges={comment.equipped_badges} max={1} fontSize={22} />
                                                    <span className="text-[11px] font-semibold text-ink-muted ml-1">
                                                        {new Date(comment.created_at).toLocaleDateString()} at{' '}
                                                        {new Date(comment.created_at).toLocaleTimeString([], {
                                                            hour: '2-digit',
                                                            minute: '2-digit',
                                                        })}
                                                    </span>
                                                </div>

                                                {/* Delete Button (Only for owner) */}
                                                {user && user.id === comment.user_id && (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleDeleteComment(comment.id)}
                                                        className={`cursor-pointer rounded-lg p-1 text-ink-muted opacity-0 transition-all hover:text-rose-400 focus-visible:opacity-100 group-hover:opacity-100 ${focusClasses}`}
                                                        title="Delete comment"
                                                    >
                                                        <Trash2 size={15} />
                                                    </button>
                                                )}

                                                {/* Report Button (Not for owner) */}
                                                {user && user.id !== comment.user_id && (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleReport('comment', comment.id)}
                                                        className={`cursor-pointer rounded-lg p-1 text-ink-muted opacity-0 transition-all hover:text-rose-400 focus-visible:opacity-100 group-hover:opacity-100 ${focusClasses}`}
                                                        title="Report comment"
                                                    >
                                                        <Flag size={15} />
                                                    </button>
                                                )}
                                            </div>
                                            <p className="whitespace-pre-wrap text-sm leading-relaxed text-ink-secondary">
                                                {comment.content}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="flex items-center justify-center rounded-xl border-2 border-dashed border-line-subtle py-10 px-4">
                                <p className="text-xs font-black italic uppercase tracking-widest text-ink-muted">
                                    No comments yet — be the first to share your thoughts
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </main>

            <ReportModal
                isOpen={isReportModalOpen}
                type={reportType}
                title={
                    reportType === 'collection' ? 'Report Collection' : 'Report Comment'
                }
                options={
                    reportType === 'collection'
                        ? [
                            {
                                value: 'Inappropriate Title/Description',
                                label: 'Inappropriate Title/Description',
                            },
                            { value: 'Spam', label: 'Spam' },
                            { value: 'Offensive Content', label: 'Offensive Content' },
                            { value: 'Other', label: 'Other' },
                        ]
                        : [
                            { value: 'harassment', label: 'Harassment' },
                            { value: 'hate_speech', label: 'Hate Speech' },
                            { value: 'spam', label: 'Spam' },
                            {
                                value: 'inappropriate_language',
                                label: 'Inappropriate Language',
                            },
                            { value: 'other', label: 'Other' },
                        ]
                }
                isSubmitting={isSubmittingReport}
                onClose={() => {
                    setIsReportModalOpen(false);
                    setReportItemId(null);
                }}
                onSubmit={({ reason, details }) => {
                    setReportReason(reason);
                    setReportDetails(details);
                    handleSubmitReport(reason, details);
                }}
            />

            <ConfirmModal
                isOpen={confirmModal.isOpen}
                title={confirmModal.title}
                message={confirmModal.message}
                variant={confirmModal.variant}
                isLoading={confirmModal.isLoading}
                onConfirm={confirmModal.onConfirm}
                onCancel={() =>
                    setConfirmModal({
                        isOpen: false,
                        title: '',
                        message: '',
                        onConfirm: () => { },
                        variant: 'default',
                        isLoading: false,
                    })
                }
            />
            <Footer />
        </div>
    );
};

export default CollectionDetails;