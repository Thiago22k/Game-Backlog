import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import axios from '../../api/axios';
import { ENDPOINTS } from '../../utils/constants';
import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/layout/Footer';
import ReviewCard from '../../components/reviews/ReviewCard';
import ReviewModal from '../../components/reviews/ReviewModal';
import { useAuth } from '../../context/AuthContext';
import NotFound from '../NotFound';

const ReviewDetails = () => {
    const { reviewId } = useParams();
    const navigate = useNavigate();
    const { isAuthenticated } = useAuth();

    const [review, setReview] = useState(null);
    const [game, setGame] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);

    useEffect(() => {
        let isMounted = true;
        const fetchReviewDetails = async () => {
            setLoading(true);
            try {
                const reviewRes = await axios.get(ENDPOINTS.REVIEWS.GET_REVIEW(reviewId));
                if (!isMounted) return;

                const reviewData = reviewRes.data;
                setReview(reviewData);

                if (reviewData.igdb_game_id) {
                    const gameRes = await axios.get(`${ENDPOINTS.GAMES.SEARCH.replace('/search', '')}/igdb/${reviewData.igdb_game_id}`);
                    if (isMounted && gameRes.data.game) {
                        setGame(gameRes.data.game);
                    }
                }
            } catch (err) {
                console.error('Error fetching review details:', err);
                if (isMounted) setError(true);
            } finally {
                if (isMounted) setLoading(false);
            }
        };

        if (reviewId) fetchReviewDetails();
        return () => { isMounted = false; };
    }, [reviewId, isAuthenticated]);

    const focusClasses = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus';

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

    if (error || !review) return <NotFound />;

    const bannerUrl = game?.screenshots?.[0]?.image_id
        ? `https://images.igdb.com/igdb/image/upload/t_1080p/${game.screenshots[0].image_id}.jpg`
        : game?.artworks?.[0]?.image_id
            ? `https://images.igdb.com/igdb/image/upload/t_1080p/${game.artworks[0].image_id}.jpg` : '';

    return (
        <div className="min-h-screen bg-surface-canvas flex flex-col">
            <Navbar />

            {/* Hero Banner Area */}
            <div className={`relative w-full overflow-hidden border-b border-line-subtle ${bannerUrl ? 'h-64 md:h-80' : 'h-36'}`}>
                {bannerUrl ? (
                    <div
                        className="absolute inset-0 bg-cover bg-center"
                        style={{ backgroundImage: `url(${bannerUrl})` }}
                    />
                ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-surface-deep to-surface-card" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-surface-canvas via-surface-canvas/80 to-transparent" />

                <div className="absolute inset-x-0 bottom-0 pb-6">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <button
                            type="button"
                            onClick={() => navigate(-1)}
                            className={`inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest text-ink-secondary hover:text-ink-primary bg-surface-card/90 hover:bg-surface-hover shadow-md shadow-black/30 transition-all duration-200 hover:-translate-y-0.5 px-3.5 py-2 rounded-xl backdrop-blur-sm cursor-pointer ${focusClasses}`}
                        >
                            <ArrowLeft size={15} />
                            Go Back
                        </button>
                    </div>
                </div>
            </div>

            <main className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10 flex-1">
                <ReviewCard
                    review={review}
                    onReviewDeleted={() => navigate(-1)}
                    onReviewUpdated={() => setIsReviewModalOpen(true)}
                    hideFullReviewLink={true}
                />
            </main>

            {isReviewModalOpen && (
                <ReviewModal
                    isOpen={isReviewModalOpen}
                    onClose={() => setIsReviewModalOpen(false)}
                    game={game || { id: review.igdb_game_id, name: review.game_name, slug: review.game_slug }}
                    existingReview={review}
                    onSaveSuccess={() => {
                        axios.get(ENDPOINTS.REVIEWS.GET_REVIEW(reviewId))
                            .then(res => setReview(res.data))
                            .catch(err => console.error(err));
                        setIsReviewModalOpen(false);
                    }}
                />
            )}

            <Footer />
        </div>
    );
};

export default ReviewDetails;