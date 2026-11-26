import { useEffect, useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { PlayingCardsFan, ChevronDown, ArrowLeft } from 'lucide-react';
import CollectionCard from '../../components/collections/CollectionCard';
import CustomSelect from '../../components/common/CustomSelect';
import axios from '../../api/axios';
import usePageTitle from '../../hooks/usePageTitle';

const PAGE_SIZE = 20;

const ProfileLikedCollections = () => {
    const { username } = useParams();

    const [allCollections, setAllCollections] = useState([]);
    const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
    const [loading, setLoading] = useState(true);
    const [sortBy, setSortBy] = useState('recent');

    usePageTitle(`${username}'s Liked Collections`);

    useEffect(() => {
        if (!username) return;
        const fetch = async () => {
            setLoading(true);
            try {
                const res = await axios.get(`/collections/liked/user/${username}`);
                setAllCollections(res.data.collections || []);
            } catch {
                setAllCollections([]);
            } finally {
                setLoading(false);
            }
        };
        fetch();
    }, [username]);

    // Ordenar colecciones
    const sortedCollections = useMemo(() => {
        let result = [...allCollections];

        switch (sortBy) {
            case 'likes':
                result.sort((a, b) => (parseInt(b.likes_count) || 0) - (parseInt(a.likes_count) || 0));
                break;
            case 'comments':
                result.sort((a, b) => (parseInt(b.comments_count) || 0) - (parseInt(a.comments_count) || 0));
                break;
            case 'games-high':
                result.sort((a, b) => (parseInt(b.game_count) || 0) - (parseInt(a.game_count) || 0));
                break;
            case 'games-low':
                result.sort((a, b) => (parseInt(a.game_count) || 0) - (parseInt(b.game_count) || 0));
                break;
            case 'recent':
            default:
                // El servidor ya las devuelve por fecha de like descendente para 'recent'
                break;
        }

        return result;
    }, [allCollections, sortBy]);

    const visibleCollections = sortedCollections.slice(0, visibleCount);
    const hasMore = visibleCount < sortedCollections.length;

    const focusClasses = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus';

    return (
        <div>
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                <h3 className="text-xl font-semibold text-ink-primary flex items-center gap-2">
                    Liked Collections
                    {!loading && (
                        <span className="text-lg font-normal text-ink-muted ml-1">
                            ({sortedCollections.length})
                        </span>
                    )}
                </h3>
                <Link
                    to={`/profile/${username}/likes`}
                    className={`text-sm text-action rounded-sm transition-colors hover:text-action-hover hover:underline flex items-center gap-1 ${focusClasses}`}
                >
                    Back to Likes
                </Link>
            </div>

            {/* Sort Controls - Estilo igual a ProfileCollections/Games */}
            {!loading && allCollections.length > 0 && (
                <div className="mb-8 flex flex-wrap gap-4 items-center">
                    <div className="flex items-center gap-2">
                        <span className="text-ink-secondary text-sm">Sort by:</span>
                        <CustomSelect
                            options={[
                                { value: 'recent', label: 'Recently Liked' },
                                { value: 'likes', label: 'Most Liked' },
                                { value: 'comments', label: 'Most Commented' },
                                { value: 'games-high', label: 'Games (High-Low)' },
                                { value: 'games-low', label: 'Games (Low-High)' },
                            ]}
                            value={sortBy}
                            onChange={(val) => {
                                setSortBy(val);
                                setVisibleCount(PAGE_SIZE);
                            }}
                        />
                    </div>
                </div>
            )}

            {loading ? (
                <div className="flex justify-center items-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-selection" />
                </div>
            ) : allCollections.length === 0 ? (
                <div className="text-center py-14 bg-surface-card border border-line rounded-xl">
                    <PlayingCardsFan size={40} className="mx-auto text-ink-muted mb-3" />
                    <p className="text-ink-secondary">No liked collections yet.</p>
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {visibleCollections.map(collection => (
                            <CollectionCard
                                key={collection.id}
                                collection={collection}
                                isOwner={false}
                            />
                        ))}
                    </div>

                    {hasMore && (
                        <div className="flex justify-center mt-10">
                            <button
                                type="button"
                                onClick={() => setVisibleCount(c => c + PAGE_SIZE)}
                                className={`flex items-center gap-2 px-6 py-2.5 bg-surface-card hover:bg-surface-hover border border-line hover:border-line-strong text-ink-primary rounded-full font-medium transition-all text-sm cursor-pointer ${focusClasses}`}
                            >
                                <ChevronDown size={16} />
                                Load more ({sortedCollections.length - visibleCount} remaining)
                            </button>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default ProfileLikedCollections;
