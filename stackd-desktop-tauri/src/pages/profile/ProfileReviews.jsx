import React, { useState, useEffect } from 'react';
import { useParams, useOutletContext } from 'react-router-dom';
import reviewService from '../../api/review.service';
import ReviewPreviewCard from '../../components/reviews/ReviewPreviewCard';
import { Loader2, Star } from 'lucide-react';

const REVIEWS_PER_PAGE = 10;

const ProfileReviews = () => {
    const { username } = useParams();
    const { isOwner } = useOutletContext();
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [error, setError] = useState(null);
    const [hasMore, setHasMore] = useState(false);
    const [total, setTotal] = useState(0);

    const fetchReviews = async (offset = 0) => {
        try {
            if (offset === 0) setLoading(true);
            else setLoadingMore(true);

            const data = await reviewService.getUserReviews(username, { limit: REVIEWS_PER_PAGE, offset });

            if (offset === 0) {
                setReviews(data.reviews);
            } else {
                setReviews(prev => [...prev, ...data.reviews]);
            }

            setHasMore(data.hasMore);
            setTotal(data.total);
            setError(null);
        } catch (err) {
            console.error('Error fetching user reviews:', err);
            setError('Failed to load reviews.');
        } finally {
            setLoading(false);
            setLoadingMore(false);
        }
    };

    useEffect(() => {
        setReviews([]);
        fetchReviews(0);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [username]);

    if (loading && reviews.length === 0) {
        return (
            <div className="flex justify-center items-center py-20">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-selection"></div>
            </div>
        );
    }

    if (error && reviews.length === 0) {
        return (
            <div className="text-center py-20 bg-surface-card rounded-xl mt-6">
                <h3 className="text-xl font-bold text-rose-400 mb-2">Oops! Something went wrong</h3>
                <p className="text-ink-secondary">{error}</p>
            </div>
        );
    }

    if (reviews.length === 0) {
        return (
            <div className="text-center py-16 bg-surface-card rounded-xl mt-6">
                <div className="flex justify-center mb-4">
                    <div className="p-4 bg-surface-deep rounded-full">
                        <Star size={32} className="text-ink-muted" />
                    </div>
                </div>
                <p className="text-ink-secondary mb-6">
                    {isOwner
                        ? "You haven't written any reviews yet."
                        : `${username} hasn't written any reviews yet.`}
                </p>
            </div>
        );
    }

    return (
        <div className="mt-8">
            <h2 className="text-2xl font-bold text-ink-primary mb-6">Reviews <span className="text-ink-muted text-lg font-normal">({total})</span></h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {reviews.map(review => (
                    <ReviewPreviewCard key={review.id} review={review} />
                ))}
            </div>

            {hasMore && (
                <div className="flex justify-center mt-10">
                    <button
                        type="button"
                        onClick={() => fetchReviews(reviews.length)}
                        disabled={loadingMore}
                        className="flex items-center gap-2 px-8 py-3 bg-surface-elevated hover:bg-surface-hover text-ink-primary font-bold rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer border border-line hover:border-line-strong shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                    >
                        {loadingMore ? (
                            <>
                                <Loader2 size={18} className="animate-spin text-selection" />
                                Loading...
                            </>
                        ) : (
                            'Load More'
                        )}
                    </button>
                </div>
            )}
        </div>
    );
};

export default ProfileReviews;