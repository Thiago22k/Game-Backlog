import { useState, useEffect } from 'react';
import { X, Plus, FolderPlus, Library, Lock, Check } from 'lucide-react';
import { useCollections } from '../../hooks/useCollections';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const AddToCollectionModal = ({ isOpen, onClose, game }) => {
    const { user } = useAuth();
    const { getUserCollections, addGameToCollection, checkGameInCollections, createCollection, loading } = useCollections();

    const [collections, setCollections] = useState([]);
    const [collectionsWithGame, setCollectionsWithGame] = useState(new Set());
    const [isCreating, setIsCreating] = useState(false);
    const [isFetching, setIsFetching] = useState(false);

    // Formulario Nueva Colección
    const [newTitle, setNewTitle] = useState('');
    const [newDescription, setNewDescription] = useState('');
    const [newIsPublic, setNewIsPublic] = useState(true);

    useEffect(() => {
        if (isOpen && user && game) {
            fetchData();
        }
    }, [isOpen, user, game]);

    const fetchData = async () => {
        setIsFetching(true);
        // Obtener las colecciones del usuario y las IDs donde ya está el juego en paralelo
        const [colRes, containsRes] = await Promise.all([
            getUserCollections(user.username, false), // false para no mostrar loader global
            checkGameInCollections(game.id || game.igdb_game_id)
        ]);

        if (colRes.success) {
            // Sort by recently updated
            setCollections(colRes.data.sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at)));
        }
        if (containsRes.success) {
            setCollectionsWithGame(new Set(containsRes.data));
        }
        setIsFetching(false);
    };

    const handleAddToCollection = async (collectionId) => {
        const result = await addGameToCollection(collectionId, game.id || game.igdb_game_id);

        if (result.success) {
            toast.success(`"${game.name}" added to collection!`);
            // Update local state to show it was added without refetching everything
            setCollectionsWithGame(prev => new Set([...prev, collectionId]));
        } else {
            toast.error(result.error || 'Failed to add game to collection');
        }
    };

    const handleCreateCollection = async (e) => {
        e.preventDefault();
        if (!newTitle.trim()) {
            toast.error('Please enter a title');
            return;
        }

        // Crear colección y pasarle el juego inicial
        const collectionData = {
            title: newTitle.trim(),
            description: newDescription.trim(),
            is_public: newIsPublic,
            games: [{ igdb_game_id: game.id || game.igdb_game_id }]
        };

        const result = await createCollection(collectionData);

        if (result.success) {
            toast.success('Collection created and game added!');
            // Refrescar y cerrar o volver a la vista de lista
            await fetchData();
            setIsCreating(false);
            setNewTitle('');
            setNewDescription('');
            setNewIsPublic(true);
        } else {
            toast.error(result.error || 'Failed to create collection');
        }
    };

    if (!isOpen) return null;

    return (
        <div
            onClick={onClose}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 px-4 backdrop-blur-sm"
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className="flex max-h-[85vh] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-line bg-surface-elevated shadow-2xl shadow-black/70"
            >
                {/* Header */}
                <div className="flex items-center justify-between border-b border-line-subtle bg-surface-card/60 p-5">
                    <div className="min-w-0 pr-3">
                        <h2 className="flex items-center text-xl font-bold text-ink-primary">
                            <FolderPlus className="mr-2 shrink-0 text-selection" size={24} />
                            Add to Collection
                        </h2>
                        <p className="mt-1 line-clamp-1 break-all text-sm text-ink-secondary">
                            {game?.name}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close"
                        className="cursor-pointer rounded-full p-2 text-ink-secondary transition-colors hover:bg-surface-hover hover:text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Content */}
                <div className="custom-scrollbar flex-1 overflow-y-auto p-5">
                    {isFetching ? (
                        <div className="flex items-center justify-center py-10">
                            <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-selection" />
                        </div>
                    ) : isCreating ? (
                        <form
                            onSubmit={handleCreateCollection}
                            className="animate-fade-in space-y-4"
                        >
                            <div>
                                <label className="mb-1 block text-sm font-medium text-ink-primary">
                                    Title *
                                </label>
                                <input
                                    type="text"
                                    value={newTitle}
                                    onChange={(e) => setNewTitle(e.target.value)}
                                    placeholder="E.g., Masterpieces, Co-op games..."
                                    className="w-full rounded-lg border border-line bg-surface-card px-4 py-2 text-ink-primary placeholder:text-ink-muted transition-colors hover:border-line-strong focus:border-selection focus:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                                    required
                                    maxLength={100}
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium text-ink-primary">
                                    Description <span className="text-ink-muted">(Optional)</span>
                                </label>
                                <textarea
                                    value={newDescription}
                                    onChange={(e) => setNewDescription(e.target.value)}
                                    placeholder="What is this collection about?"
                                    className="h-24 w-full resize-none rounded-lg border border-line bg-surface-card px-4 py-2 text-ink-primary placeholder:text-ink-muted transition-colors hover:border-line-strong focus:border-selection focus:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                                    maxLength={500}
                                />
                            </div>

                            <div className="flex items-center space-x-3 rounded-lg border border-line bg-surface-card p-3">
                                <label className="relative inline-flex cursor-pointer items-center">
                                    <input
                                        type="checkbox"
                                        checked={newIsPublic}
                                        onChange={(e) => setNewIsPublic(e.target.checked)}
                                        className="peer sr-only"
                                    />
                                    <div className="h-6 w-11 rounded-full bg-surface-hover transition-colors peer-checked:bg-selection peer-focus-visible:ring-2 peer-focus-visible:ring-focus after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:bg-ink-primary after:transition-all after:content-[''] peer-checked:after:translate-x-full peer-checked:after:bg-selection-ink" />
                                </label>
                                <div>
                                    <p className="flex items-center text-sm font-medium text-ink-primary">
                                        {newIsPublic ? (
                                            'Public Collection'
                                        ) : (
                                            <>
                                                <Lock className="mr-1.5 text-ink-secondary" size={14} />{' '}
                                                Private Collection
                                            </>
                                        )}
                                    </p>
                                    <p className="text-xs text-ink-secondary">
                                        {newIsPublic
                                            ? 'Anyone can see your collection'
                                            : 'Only you can see this collection'}
                                    </p>
                                </div>
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setIsCreating(false)}
                                    className="flex-1 cursor-pointer rounded-lg bg-surface-card px-4 py-2 text-sm font-medium text-ink-primary transition-colors hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="flex-1 cursor-pointer rounded-lg bg-action px-4 py-2 text-sm font-bold text-action-ink transition-colors hover:bg-action-hover active:bg-action-active focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {loading ? 'Creating...' : 'Create & Add'}
                                </button>
                            </div>
                        </form>
                    ) : (
                        <div className="space-y-4">
                            <button
                                type="button"
                                onClick={() => setIsCreating(true)}
                                className="group flex w-full cursor-pointer items-center justify-center space-x-2 rounded-xl border-2 border-dashed border-line p-4 text-ink-secondary transition-all hover:border-action hover:bg-action-subtle hover:text-action focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                            >
                                <div className="rounded-full bg-surface-card p-1.5 transition-colors group-hover:bg-action/20">
                                    <Plus size={18} />
                                </div>
                                <span className="font-medium">Create New Collection</span>
                            </button>

                            {collections.length > 0 ? (
                                <div className="space-y-2">
                                    <h3 className="mb-3 mt-6 px-1 text-xs font-semibold uppercase tracking-wider text-ink-muted">
                                        Your Collections
                                    </h3>
                                    {collections.map((collection) => {
                                        const alreadyAdded = collectionsWithGame.has(collection.id);

                                        return (
                                            <div
                                                key={collection.id}
                                                className="flex items-center justify-between rounded-xl border border-line bg-surface-card p-3 transition-colors hover:border-line-strong"
                                            >
                                                <div className="mr-3 flex items-center overflow-hidden">
                                                    <div className="mr-3 flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-surface-elevated text-ink-secondary">
                                                        <Library size={20} />
                                                    </div>
                                                    <div className="min-w-0">
                                                        <h4 className="truncate font-medium text-ink-primary">
                                                            {collection.title}
                                                        </h4>
                                                        <p className="mt-0.5 truncate text-xs text-ink-secondary">
                                                            {collection.game_count || 0} games •{' '}
                                                            {collection.is_public ? 'Public' : 'Private'}
                                                        </p>
                                                    </div>
                                                </div>

                                                <button
                                                    type="button"
                                                    onClick={() => handleAddToCollection(collection.id)}
                                                    disabled={alreadyAdded || loading}
                                                    className={`flex flex-shrink-0 items-center rounded-full border px-4 py-1.5 text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus ${alreadyAdded
                                                            ? 'cursor-not-allowed border-line bg-surface-elevated text-ink-muted'
                                                            : 'cursor-pointer border-action/25 bg-action-subtle text-action hover:bg-action hover:text-action-ink'
                                                        }`}
                                                >
                                                    {alreadyAdded ? (
                                                        <>
                                                            <Check size={14} className="mr-1.5" /> Added
                                                        </>
                                                    ) : (
                                                        'Add'
                                                    )}
                                                </button>
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="py-8 text-center">
                                    <Library className="mx-auto mb-3 text-ink-muted" size={32} />
                                    <p className="text-ink-secondary">
                                        You don't have any collections yet.
                                    </p>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AddToCollectionModal;
