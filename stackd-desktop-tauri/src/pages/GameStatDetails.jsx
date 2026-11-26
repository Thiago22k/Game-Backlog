import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Frown, Library } from 'lucide-react';
import axios from '../api/axios';
import { ENDPOINTS } from '../utils/constants';
import { getAvatarUrl } from '../utils/avatar';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import NotFound from './NotFound';
import { getGameBanner, getGameCover } from '../utils/formatters';
import CollectionCard from '../components/collections/CollectionCard';
import ReviewPreviewCard from '../components/reviews/ReviewPreviewCard';

const focusClasses = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus';

const STATS_INFO = {
    playing: { label: 'Playing', color: 'text-blue-400' },
    completed: { label: 'Completed', color: 'text-status-success' },
    wishlist: { label: 'Wishlist', color: 'text-cyan-400' },
    backlog: { label: 'Backlog', color: 'text-purple-400' },
    dropped: { label: 'Dropped', color: 'text-rose-400' },
    likes: { label: 'Liked', color: 'text-rose-400' },
    collections: { label: 'In Collections', color: 'text-selection' },
    reviews: { label: 'Reviewed', color: 'text-amber-400' },
};

const GameStatDetails = () => {
    const { slug, stat } = useParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [game, setGame] = useState(null);
    const [users, setUsers] = useState([]);
    const [collections, setCollections] = useState([]);
    const [reviews, setReviews] = useState([]);
    const [gameStats, setGameStats] = useState(null);

    useEffect(() => {
        let isMounted = true;
        const fetchData = async () => {
            setLoading(true);
            setError(false);
            try {
                // First get game details by slug
                const gameRes = await axios.get(`${ENDPOINTS.GAMES.SEARCH.replace('/search', '')}/igdb/${slug}`);
                if (!isMounted) return;

                const gameData = gameRes.data.game;
                if (!gameData) {
                    setError(true);
                    setLoading(false);
                    return;
                }
                setGame(gameData);

                // Fetch users by stat and game stats if necessary
                let collectionsRes = null;
                let reviewsRes = null;
                let usersRes = null;
                let statsRes = null;

                if (stat === 'collections') {
                    const [cRes, sRes] = await Promise.all([
                        axios.get(ENDPOINTS.COLLECTIONS.GAME_COLLECTIONS(gameData.id)),
                        axios.get(ENDPOINTS.GAMES.GAME_STATS(gameData.id))
                    ]);
                    collectionsRes = cRes;
                    statsRes = sRes;
                } else if (stat === 'reviews') {
                    reviewsRes = await axios.get(`${ENDPOINTS.REVIEWS.BY_GAME(gameData.id)}?limit=50`);
                } else {
                    usersRes = await axios.get(ENDPOINTS.GAMES.GAME_STAT_USERS(gameData.id, stat));
                }

                if (isMounted) {
                    if (stat === 'collections') {
                        setCollections(collectionsRes?.data?.collections || []);
                        setGameStats(statsRes?.data?.stats || null);
                    } else if (stat === 'reviews') {
                        const enhancedReviews = (reviewsRes?.data || []).map(r => ({
                            ...r,
                            game_name: gameData.name,
                            game_slug: slug
                        }));
                        setReviews(enhancedReviews);
                    } else {
                        setUsers(usersRes?.data?.users || []);
                    }
                }
            } catch (err) {
                console.error('Error fetching game stat users:', err);
                if (isMounted) setError(true);
            } finally {
                if (isMounted) setLoading(false);
            }
        };
        fetchData();
        return () => { isMounted = false; };
    }, [slug, stat]);

    if (loading) {
        return (
            <div className="min-h-screen bg-surface-canvas">
                <Navbar />
                <div className="flex items-center justify-center h-[80vh]">
                    <div className="inline-block animate-spin rounded-full h-10 w-10 border-b-2 border-selection" />
                </div>
            </div>
        );
    }

    if (error || !STATS_INFO[stat]) {
        return <NotFound />;
    }

    const statInfo = STATS_INFO[stat];
    const banner = getGameBanner(game);
    const cover = getGameCover(game);

    return (
        <div className="min-h-screen bg-surface-canvas">
            <Navbar />

            {/* Hero Section */}
            <div className="relative overflow-hidden border-b border-line-subtle">
                {banner && (
                    <div
                        className="absolute inset-0 bg-cover bg-center"
                        style={{
                            backgroundImage: `linear-gradient(to bottom, rgba(12, 13, 16, 0.8), var(--bg-canvas)), url(${banner})`
                        }}
                    />
                )}
                {!banner && <div className="absolute inset-0 bg-surface-card" />}

                <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12">
                    <button
                        type="button"
                        onClick={() => navigate(`/game/${slug}`)}
                        className={`flex items-center gap-2 text-ink-secondary hover:text-ink-primary transition-colors mb-6 text-sm w-fit rounded-md px-1.5 py-1 cursor-pointer ${focusClasses}`}
                    >
                        <ArrowLeft size={16} />
                        Back to Game
                    </button>

                    <div className="flex items-center gap-6">
                        <img
                            src={cover}
                            alt={game.name}
                            className="w-20 h-28 md:w-24 md:h-36 object-cover rounded-lg shadow-xl shadow-black/60 ring-1 ring-line"
                            onError={(e) => { e.target.src = 'https://via.placeholder.com/150x200?text=No+Cover'; }}
                        />
                        <div>
                            <h1 className="text-3xl md:text-5xl font-black text-ink-primary leading-tight mb-2">
                                {game.name}
                            </h1>
                            <div className="flex items-center gap-2 text-lg">
                                {stat === 'collections' ? (
                                    <>
                                        <span className="text-ink-secondary">Added to</span>
                                        <span className={`font-bold uppercase tracking-wide ${statInfo.color}`}>
                                            Collections
                                        </span>
                                    </>
                                ) : stat === 'reviews' ? (
                                    <>
                                        <span className="text-ink-secondary">Total</span>
                                        <span className="font-bold uppercase tracking-wide text-ink-primary">
                                            Reviews
                                        </span>
                                    </>
                                ) : (
                                    <>
                                        <span className="text-ink-secondary">Users who</span>
                                        <span className={`font-bold uppercase tracking-wide ${statInfo.color}`}>
                                            {stat === 'playing' ? 'are playing' : statInfo.label}
                                        </span>
                                    </>
                                )}
                                <span className="bg-surface-elevated text-ink-primary text-xs font-black px-2 py-0.5 rounded-full ml-2">
                                    {stat === 'collections' ? collections.length : stat === 'reviews' ? reviews.length : users.length}
                                </span>
                            </div>

                            {stat === 'collections' && gameStats && (
                                <div className="mt-4 text-sm text-ink-secondary font-medium">
                                    <p>Based on {gameStats.collectionsCount} total collections:</p>
                                    <ul className="list-disc list-inside mt-1 ml-1 space-y-0.5">
                                        <li><span className="text-ink-primary">{gameStats.collectionsPublic}</span> public collections (shown here)</li>
                                        <li><span className="text-ink-primary">{gameStats.collectionsPrivate}</span> in private collections (hidden)</li>
                                    </ul>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Users / Collections / Reviews Grid */}
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                {stat === 'collections' ? (
                    collections.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {collections.map(collection => (
                                <CollectionCard
                                    key={collection.id}
                                    collection={collection}
                                    showCreator={true}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="bg-surface-card rounded-2xl p-16 text-center border border-dashed border-line flex flex-col items-center">
                            <Library size={48} className="text-ink-muted mb-4" />
                            <h3 className="text-xl font-bold text-ink-primary mb-2">No collections found</h3>
                            <p className="text-ink-secondary">This game hasn't been added to any public collections yet.</p>
                        </div>
                    )
                ) : stat === 'reviews' ? (
                    reviews.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {reviews.map(review => (
                                <ReviewPreviewCard
                                    key={review.id}
                                    review={review}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="bg-surface-card rounded-2xl p-16 text-center border border-dashed border-line flex flex-col items-center">
                            <Frown size={48} className="text-ink-muted mb-4" />
                            <h3 className="text-xl font-bold text-ink-primary mb-2">No reviews found</h3>
                            <p className="text-ink-secondary">No one has reviewed this game yet.</p>
                        </div>
                    )
                ) : (
                    users.length > 0 ? (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                            {users.map((user) => (
                                <Link
                                    key={user.id}
                                    to={`/profile/${user.username}`}
                                    className={`bg-surface-card rounded-xl p-4 flex flex-col items-center gap-3 shadow-md shadow-black/30 hover:-translate-y-1 hover:bg-surface-hover transition-all duration-200 group cursor-pointer ${focusClasses}`}
                                >
                                    <div className="w-16 h-16 rounded-full overflow-hidden bg-surface-elevated ring-2 ring-transparent group-hover:ring-line-strong transition-all">
                                        {user.avatar_url ? (
                                            <img src={getAvatarUrl(user)} alt={user.username} className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-ink-muted font-bold text-xl uppercase">
                                                {user.username.charAt(0)}
                                            </div>
                                        )}
                                    </div>
                                    <div className="text-center w-full">
                                        <p className="text-ink-primary font-semibold text-sm truncate group-hover:text-action transition-colors">
                                            {user.username}
                                        </p>
                                        {user.stat_date && (
                                            <p className="text-[10px] text-ink-muted mt-1 uppercase tracking-wider">
                                                {new Date(user.stat_date).toLocaleDateString()}
                                            </p>
                                        )}
                                    </div>
                                </Link>
                            ))}
                        </div>
                    ) : (
                        <div className="bg-surface-card rounded-2xl p-16 text-center border border-dashed border-line flex flex-col items-center">
                            <Frown size={48} className="text-ink-muted mb-4" />
                            <h3 className="text-xl font-bold text-ink-primary mb-2">No users found</h3>
                            <p className="text-ink-secondary">No one has {statInfo.label.toLowerCase()} this game yet.</p>
                        </div>
                    )
                )}
            </div>

            <Footer />
        </div>
    );
};

export default GameStatDetails;