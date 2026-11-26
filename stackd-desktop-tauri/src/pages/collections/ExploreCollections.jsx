import { useState, useEffect } from 'react';
import axios from '../../api/axios';
import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/layout/Footer';
import CollectionCard from '../../components/collections/CollectionCard';
import { PlayingCardsFan } from 'lucide-react';
import toast from 'react-hot-toast';
import useSEO from '../../hooks/useSEO';

const ExploreCollections = () => {
    const [collections, setCollections] = useState({
        recent: [],
        popular: [],
        interactive: []
    });
    const [loading, setLoading] = useState(true);

    useSEO({ title: 'Collections', description: 'Explore curated game collections created by the Stackd community. Find your next favorite games.' });

    useEffect(() => {
        const fetchCollections = async () => {
            try {
                setLoading(true);
                const res = await axios.get('/collections/explore');
                setCollections(res.data);
            } catch (error) {
                console.error('Error fetching explore collections:', error);
                toast.error('Failed to load collections');
            } finally {
                setLoading(false);
            }
        };

        fetchCollections();
    }, []);

    const CollectionSection = ({ title, data }) => {
        if (!loading && data.length === 0) return null;

        return (
            <section className="mb-12">
                <h2 className="text-2xl font-bold text-ink-primary mb-6">{title}</h2>

                {loading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {[...Array(4)].map((_, i) => (
                            <div key={i} className="bg-surface-card rounded-xl h-72 animate-pulse" />
                        ))}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {data.map(collection => (
                            <CollectionCard
                                key={collection.id}
                                collection={collection}
                                showCreator={true}
                                showPrivacy={false}
                            />
                        ))}
                    </div>
                )}
            </section>
        );
    };

    return (
        <div className="min-h-screen bg-surface-canvas">
            <Navbar />

            <main className="max-w-7xl mx-auto pt-32 pb-12 px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-16">
                    <h1 className="text-4xl md:text-5xl font-extrabold text-ink-primary mb-4 tracking-tight">
                        Discover User <span className="text-selection">Collections</span>
                    </h1>
                    <p className="text-ink-secondary text-lg max-w-2xl mx-auto leading-relaxed">
                        Explore game lists curated by the community. Find your next favorite game or share your own taste with the world.
                    </p>
                </div>

                <CollectionSection
                    title="Recently Added"
                    data={collections.recent}
                />

                <CollectionSection
                    title="Most Liked"
                    data={collections.popular}
                />

                <CollectionSection
                    title="Most Interactive"
                    data={collections.interactive}
                />

                {!loading && Object.values(collections).every(arr => arr.length === 0) && (
                    <div className="flex flex-col items-center justify-center py-20 bg-surface-card rounded-2xl">
                        <PlayingCardsFan size={64} className="text-ink-muted mb-4" />
                        <h3 className="text-xl font-medium text-ink-primary">No collections found</h3>
                        <p className="text-ink-muted mt-2">Check back later for community creations.</p>
                    </div>
                )}
            </main>
            <Footer />
        </div>
    );
};

export default ExploreCollections;