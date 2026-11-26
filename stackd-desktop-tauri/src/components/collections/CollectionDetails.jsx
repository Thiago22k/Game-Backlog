import { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import { useParams, useNavigate, Link, useLocation } from 'react-router-dom';
import { ArrowLeft, Edit3, Heart, Share2, Trash2, Calendar, Gamepad2, User as UserIcon, Lock, Flag, X } from 'lucide-react';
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
import { ASSETS_BASE_URL } from '../../utils/constants';
import ConfirmModal from '../common/ConfirmModal';
import ReportModal from '../common/ReportModal';
import { getAvatarUrl } from '../../utils/avatar';
import axios from '../../api/axios';

const CollectionDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const { user } = useAuth();
    const { getCollectionDetails, toggleLike, getComments, addComment, deleteComment, loading } = useCollections();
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
    const itemsPerPage = 12; // 3 rows of 4

    // Report Modals State
    const [isReportModalOpen, setIsReportModalOpen] = useState(false);
    const [reportType, setReportType] = useState('collection'); // 'collection' or 'comment'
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


    useEffect(() => {
        const fetchDetails = async () => {
            // Cargar user games en paralelo si está autenticado
            const [result, userGamesResult] = await Promise.all([
                getCollectionDetails(id),
                user ? getUserGames() : Promise.resolve({ success: false, data: [] })
            ]);

            if (result.success && result.data) {
                setCollection(result.data);

                const userGamesData = userGamesResult.success ? userGamesResult.data : [];
                userGamesRef.current = userGamesData;

                // Merge user status/rating into collection games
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

                // Cargar comentarios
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

    // Constante local para statuses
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
    }, [user, addGame, deleteGame]); // updateCollectionGame is not a dependency if it's not wrapped in useCallback, but it's defined in the component. Actually updateCollectionGame should be wrapped too or defined inside. I'll just add it to deps for now or skip it if it doesn't change.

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

        // Optimistic update
        setIsLiked(!isLiked);
        setLikesCount(prev => isLiked ? prev - 1 : prev + 1);

        const result = await toggleLike(id);
        if (!result.success) {
            // Revert changes if API fails
            setIsLiked(isLiked);
            setLikesCount(prev => isLiked ? prev + 1 : prev - 1);
            toast.error('Failed to update like status');
        } else {
            // Sincronizar con datos reales del backend
            setIsLiked(result.data.liked);
            setLikesCount(result.data.likes_count);
        }
    };

    const handleShare = () => {
        navigator.clipboard.writeText(window.location.href);
        toast.success('Link copied to clipboard!');
    };

    const handleReport = (type, id = null) => {
        setReportType(type);
        setReportItemId(id);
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

    // Loading state while fetching initial data
    if (!collection && !isPrivateError && !notFound) {
        return (
            <div className="min-h-screen bg-surface-canvas">
                <Navbar />
                <div className="flex h-[calc(100vh-64px)] items-center justify-center">
                    <div className="h-12 w-12 animate-spin rounded-full border-t-2 border-selection" />
                </div>
                <Footer />
            </div>
        );
    }

    if (isPrivateError) {
        return (
            <div className="min-h-screen bg-surface-canvas">
                <Navbar />
                <main className="mx-auto max-w-7xl px-4 pb-8 pt-32 sm:px-6 lg:px-8">
                    <button
                        type="button"
                        onClick={() => navigate(-1)}
                        className="mb-6 flex cursor-pointer items-center rounded-md text-ink-secondary transition-colors hover:text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                    >
                        <ArrowLeft size={20} className="mr-2" />
                        Back
                    </button>
                    <div className="relative mt-8 flex flex-col items-center justify-center overflow-hidden rounded-xl border border-line bg-surface-card py-24 shadow-lg shadow-black/50">
                        <div className="absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-selection/5 blur-3xl" />

                        <div className="relative mb-6 rounded-full border border-line bg-surface-elevated p-5 shadow-inner">
                            <Lock className="text-selection" size={56} strokeWidth={1.5} />
                        </div>
                        <h3 className="mb-3 text-3xl font-bold tracking-wide text-ink-primary">
                            Private Collection
                        </h3>
                        <p className="max-w-md text-center leading-relaxed text-ink-secondary">
                            The creator has chosen to keep this collection private.
                        </p>
                    </div>
                </main>
                <Footer />
            </div>
        );
    }

    if (notFound) return <NotFound />;

    const isOwner = user && user.id === collection.user_id;

    return (
        <div className="min-h-screen bg-surface-canvas">
            <Navbar />
            <main className="mx-auto max-w-7xl px-4 pb-8 pt-32 sm:px-6 lg:px-8">
                {/* Back Button */}
                <button
                    type="button"
                    onClick={() => navigate(-1)}
                    className="mb-6 flex cursor-pointer items-center rounded-md text-ink-secondary transition-colors hover:text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                >
                    <ArrowLeft size={20} className="mr-2" />
                    Back
                </button>

                {/* Header Section */}
                <div className="mb-14">
                    <div className="max-w-4xl">
                        <h1 className="mb-4 text-balance text-3xl font-bold text-ink-primary md:text-5xl">
                            {collection.title}
                        </h1>

                        <div className="mb-6 flex flex-wrap items-center gap-4 text-sm text-ink-secondary">
                            {isOwner ? (
                                <Link
                                    to={`/profile/${user.username}`}
                                    className="flex items-center font-medium text-ink-primary transition-colors hover:text-action"
                                >
                                    <div className="mr-1.5 h-5 w-5 overflow-hidden rounded-full border border-line bg-surface-card">
                                        <img
                                            src={getAvatarUrl(user, { animated: false })}
                                            alt={user.username}
                                            className="h-full w-full object-cover"
                                        />
                                    </div>
                                    {user.username}
                                </Link>
                            ) : (
                                <Link
                                    to={`/profile/${collection.creator_username}`}
                                    className="flex items-center font-medium text-ink-primary transition-colors hover:text-action"
                                >
                                    <div className="mr-1.5 h-5 w-5 overflow-hidden rounded-full border border-line bg-surface-card">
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
                                    </div>
                                    {collection.creator_username}
                                </Link>
                            )}

                            <span className="text-ink-muted">•</span>

                            <span className="tabular-nums">
                                {collection.games?.length || 0} Games
                            </span>

                            <span className="text-ink-muted">•</span>

                            <span>
                                Updated {new Date(collection.updated_at).toLocaleDateString()}
                            </span>
                        </div>

                        {/* Actions */}
                        <div className="mb-8 flex flex-wrap items-center gap-3">
                            {isOwner && (
                                <Link
                                    to={`/collections/${collection.id}/edit`}
                                    state={{ from: location.pathname }}
                                    className="flex items-center rounded-full border border-line bg-surface-card px-4 py-2 text-sm font-medium text-ink-primary transition-colors hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                                >
                                    <Edit3 size={16} className="mr-2" />
                                    Edit
                                </Link>
                            )}

                            <button
                                type="button"
                                onClick={handleShare}
                                className="flex cursor-pointer items-center rounded-full border border-line bg-surface-card px-4 py-2 text-sm font-medium text-ink-primary transition-colors hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                            >
                                <Share2 size={16} className="mr-2" />
                                Share
                            </button>

                            <button
                                type="button"
                                onClick={handleToggleLike}
                                className={`flex cursor-pointer items-center rounded-full border px-4 py-2 text-sm font-medium tabular-nums transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus ${isLiked
                                        ? 'border-pink-500/30 bg-pink-500/15 text-pink-400 hover:bg-pink-500/25'
                                        : 'border-line bg-surface-card text-ink-primary hover:bg-surface-hover'
                                    }`}
                            >
                                <Heart
                                    size={16}
                                    className={`mr-2 transition-transform ${isLiked ? 'scale-110 fill-current shadow-sm' : ''
                                        }`}
                                />
                                {likesCount} {likesCount === 1 ? 'Like' : 'Likes'}
                            </button>

                            {!isOwner && user && (
                                <button
                                    type="button"
                                    onClick={() => handleReport('collection')}
                                    className="flex cursor-pointer items-center rounded-full border border-line bg-surface-card px-4 py-2 text-sm font-medium text-ink-secondary transition-colors hover:bg-surface-hover hover:text-rose-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                                    title="Report Collection"
                                >
                                    <Flag size={16} className="mr-2" />
                                    Report
                                </button>
                            )}
                        </div>

                        {collection.description && (
                            <p className="text-lg leading-relaxed text-ink-secondary">
                                {collection.description}
                            </p>
                        )}
                    </div>
                </div>

                {/* Games Grid */}
                <div className="mb-12" ref={gridRef}>
                    <h2 className="mb-6 flex items-center text-2xl font-bold text-ink-primary">
                        <Gamepad2 className="mr-3 text-selection" />
                        Games in this Collection
                        {collectionGames && (
                            <span className="ml-3 text-sm font-normal tabular-nums text-ink-muted">
                                ({collectionGames.length} games)
                            </span>
                        )}
                    </h2>

                    {collectionGames && collectionGames.length > 0 ? (
                        <>
                            <div className="mb-10 grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                                {paginatedGames.map((cg) => {
                                    const releaseDate = cg.game_details?.first_release_date
                                        ? new Date(cg.game_details.first_release_date * 1000)
                                        : null;

                                    // Periodo de gracia de 24 horas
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
                                <div className="mt-8 flex flex-wrap items-center justify-center gap-2 pb-8">
                                    <button
                                        type="button"
                                        onClick={() => handlePageChange(currentPage - 1)}
                                        disabled={currentPage === 1}
                                        className={`flex items-center rounded-full border px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus ${currentPage === 1
                                                ? 'cursor-not-allowed border-line-subtle bg-surface-card/40 text-ink-muted'
                                                : 'cursor-pointer border-line bg-surface-card text-ink-primary hover:bg-surface-hover'
                                            }`}
                                    >
                                        Prev
                                    </button>

                                    <div className="mx-2 flex items-center gap-1">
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
                                                        className={`flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border text-sm font-medium tabular-nums transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus ${currentPage === pageNum
                                                                ? 'scale-110 border-selection bg-selection font-bold text-selection-ink shadow-sm'
                                                                : 'border-line bg-surface-card text-ink-secondary hover:bg-surface-hover hover:text-ink-primary'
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
                                        className={`flex items-center rounded-full border px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus ${currentPage === totalPages
                                                ? 'cursor-not-allowed border-line-subtle bg-surface-card/40 text-ink-muted'
                                                : 'cursor-pointer border-line bg-surface-card text-ink-primary hover:bg-surface-hover'
                                            }`}
                                    >
                                        Next
                                    </button>
                                </div>
                            )}
                        </>
                    ) : (
                        <div className="rounded-xl border border-line bg-surface-card p-12 text-center">
                            <Gamepad2 size={48} className="mx-auto mb-4 text-ink-muted" />
                            <h3 className="mb-2 text-xl font-medium text-ink-primary">
                                No games yet
                            </h3>
                            <p className="text-ink-secondary">
                                {isOwner
                                    ? "You haven't added any games to this collection yet. Click 'Edit' to start."
                                    : "The creator hasn't added any games to this collection yet."}
                            </p>
                        </div>
                    )}
                </div>

                {/* Comments Section */}
                <div className="rounded-2xl bg-surface-card p-6 md:p-8">
                    <h2 className="mb-8 border-b border-line pb-4 text-2xl font-bold text-ink-primary">
                        Comments ({comments.length})
                    </h2>

                    {/* Add Comment Form */}
                    {user ? (
                        <form onSubmit={handleAddComment} className="mb-10">
                            <div className="flex items-start gap-4">
                                <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center overflow-hidden rounded-full border border-line bg-surface-elevated text-lg font-bold text-ink-primary">
                                    <img
                                        src={getAvatarUrl(user, { animated: false })}
                                        alt="Avatar"
                                        className="h-full w-full bg-surface-deep object-cover"
                                    />
                                </div>
                                <div className="relative flex flex-1 flex-col overflow-hidden rounded-xl border border-line bg-surface-deep transition-colors focus-within:border-selection">
                                    <textarea
                                        value={newComment}
                                        onChange={(e) => setNewComment(e.target.value)}
                                        placeholder="Add a comment..."
                                        className="min-h-[100px] w-full resize-none bg-transparent px-4 py-3 text-ink-primary placeholder:text-ink-muted focus:outline-none"
                                    />
                                    <div className="flex justify-end border-t border-line-subtle bg-surface-elevated/60 px-4 py-2">
                                        <button
                                            type="submit"
                                            disabled={isSubmittingComment || !newComment.trim()}
                                            className="cursor-pointer rounded-lg bg-action px-6 py-2 font-semibold text-action-ink transition-colors hover:bg-action-hover active:bg-action-active focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            {isSubmittingComment ? 'Posting...' : 'Post Comment'}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </form>
                    ) : (
                        <div className="mb-10 rounded-xl border border-line bg-surface-elevated p-4 text-center">
                            <p className="text-ink-secondary">
                                <Link
                                    to="/login"
                                    className="font-semibold text-action transition-colors hover:text-action-hover hover:underline"
                                >
                                    Log in
                                </Link>{' '}
                                to join the discussion.
                            </p>
                        </div>
                    )}

                    {/* Comments List */}
                    <div className="space-y-6">
                        {comments.length > 0 ? (
                            comments.map((comment) => (
                                <div key={comment.id} className="group flex gap-4">
                                    <Link
                                        to={`/profile/${comment.username}`}
                                        className="flex h-10 w-10 flex-shrink-0 items-center justify-center overflow-hidden rounded-full bg-surface-elevated text-lg font-bold text-ink-primary transition-all hover:ring-2 hover:ring-selection"
                                    >
                                        <img
                                            src={getAvatarUrl(
                                                {
                                                    avatar_url: comment.avatar_url,
                                                    avatar_static_url: comment.avatar_static_url,
                                                },
                                                { animated: false }
                                            )}
                                            alt="Avatar"
                                            className="h-full w-full bg-surface-deep object-cover"
                                        />
                                    </Link>
                                    <div className="flex-1">
                                        <div className="relative rounded-xl rounded-tl-none border border-line bg-surface-deep p-4">
                                            <div className="mb-2 flex items-start justify-between">
                                                <div>
                                                    <Link
                                                        to={`/profile/${comment.username}`}
                                                        className="mr-2 font-semibold text-ink-primary transition-colors hover:text-action"
                                                    >
                                                        {comment.username}
                                                    </Link>
                                                    <span className="text-xs text-ink-muted">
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
                                                        className="cursor-pointer rounded p-1 text-ink-muted opacity-0 transition-all hover:text-rose-400 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus group-hover:opacity-100"
                                                        title="Delete comment"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                )}

                                                {/* Report Button (Not for owner) */}
                                                {user && user.id !== comment.user_id && (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleReport('comment', comment.id)}
                                                        className="cursor-pointer rounded p-1 text-ink-muted opacity-0 transition-all hover:text-rose-400 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus group-hover:opacity-100"
                                                        title="Report comment"
                                                    >
                                                        <Flag size={16} />
                                                    </button>
                                                )}
                                            </div>
                                            <p className="whitespace-pre-wrap leading-relaxed text-ink-secondary">
                                                {comment.content}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="py-8 text-center">
                                <p className="text-ink-muted">
                                    No comments yet. Be the first to share your thoughts!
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
