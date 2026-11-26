import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams, Link, useLocation } from 'react-router-dom';
import { Search, Plus, Trash2, ArrowLeft, GripVertical } from 'lucide-react';
import toast from 'react-hot-toast';
import { useCollections } from '../../hooks/useCollections';
import axios from '../../api/axios';
import { getGameCover, PLACEHOLDER_COVER } from '../../utils/formatters';
import Navbar from '../layout/Navbar';
import { useAuth } from '../../context/AuthContext';
import ConfirmModal from '../common/ConfirmModal';

const CATEGORIES = {
    0: 'Main Game',
    1: 'DLC / Addon',
    2: 'Expansion',
    3: 'Bundle',
    4: 'Standalone Expansion',
    5: 'Mod',
    6: 'Episode',
    7: 'Season',
    8: 'Remake',
    9: 'Remaster',
    10: 'Expanded Game',
    11: 'Port',
    12: 'Fork',
    13: 'Pack',
    14: 'Update'
};

const CollectionForm = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const { id } = useParams();
    const isEditing = !!id;

    // Define adónde enviar al usuario tras crear, editar o eliminar
    const from = location.state?.from || `/profile/${user?.username}/collections`;

    const { createCollection, updateCollection, getCollectionDetails, deleteCollection, loading: saving } = useCollections();

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [isPublic, setIsPublic] = useState(true);

    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [isSearching, setIsSearching] = useState(false);

    const [selectedGames, setSelectedGames] = useState([]);

    // Confirm Modal State
    const [confirmModal, setConfirmModal] = useState({
        isOpen: false,
        title: '',
        message: '',
        onConfirm: () => { },
        variant: 'default',
        isLoading: false
    });

    // Cargar datos si es edición
    useEffect(() => {
        if (isEditing) {
            const fetchCollection = async () => {
                const result = await getCollectionDetails(id);
                if (result.success) {
                    setTitle(result.data.title);
                    setDescription(result.data.description || '');
                    setIsPublic(result.data.is_public);

                    if (result.data.games) {
                        const mappedGames = result.data.games.map(g => ({
                            ...g.game_details,
                            igdb_game_id: g.igdb_game_id
                        }));
                        setSelectedGames(mappedGames);
                    }
                } else {
                    toast.error('Could not load collection');
                    navigate(-1);
                }
            };
            fetchCollection();
        }
    }, [isEditing, id, getCollectionDetails, navigate]);

    // Manejo de búsqueda usando debounce simple
    useEffect(() => {
        const timer = setTimeout(async () => {
            if (searchQuery.trim().length > 2) {
                setIsSearching(true);
                try {
                    const response = await axios.get(`/games/search?query=${encodeURIComponent(searchQuery)}`);
                    setSearchResults(response.data.games);
                } catch (error) {
                    console.error('Search error:', error);
                    setSearchResults([]);
                } finally {
                    setIsSearching(false);
                }
            } else {
                setSearchResults([]);
            }
        }, 500);

        return () => clearTimeout(timer);
    }, [searchQuery]);

    const handleAddGame = (game) => {
        if (selectedGames.some(g => (g.id || g.igdb_game_id) === game.id)) {
            toast.error('Game already in collection');
            return;
        }
        setSelectedGames([...selectedGames, { ...game, igdb_game_id: game.id }]);
        setSearchQuery('');
        setSearchResults([]);
    };

    const handleRemoveGame = (gameId) => {
        setSelectedGames(selectedGames.filter(g => (g.id || g.igdb_game_id) !== gameId));
    };

    // Funciones simples para mover arriba/abajo (reemplazo simple de drag and drop)
    const moveGameUp = (index) => {
        if (index === 0) return;
        const newGames = [...selectedGames];
        [newGames[index - 1], newGames[index]] = [newGames[index], newGames[index - 1]];
        setSelectedGames(newGames);
    };

    const moveGameDown = (index) => {
        if (index === selectedGames.length - 1) return;
        const newGames = [...selectedGames];
        [newGames[index + 1], newGames[index]] = [newGames[index], newGames[index + 1]];
        setSelectedGames(newGames);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!title.trim()) {
            toast.error('Title is required');
            return;
        }

        const payload = {
            title,
            description,
            is_public: isPublic,
            games: selectedGames.map((g, idx) => ({ igdb_game_id: g.id || g.igdb_game_id, sort_order: idx }))
        };

        let result;
        if (isEditing) {
            result = await updateCollection(id, payload);
        } else {
            result = await createCollection(payload);
        }

        if (result.success) {
            toast.success(`Collection ${isEditing ? 'updated' : 'created'} successfully!`);
            navigate(from);
        }
    };

    const handleDelete = async () => {
        setConfirmModal({
            isOpen: true,
            title: 'Delete Collection',
            message: 'Are you sure you want to delete this collection? This action cannot be undone and all data associated with this collection will be lost.',
            variant: 'danger',
            confirmLabel: 'Delete Collection',
            onConfirm: async () => {
                setConfirmModal(prev => ({ ...prev, isLoading: true }));
                const result = await deleteCollection(id);
                if (result.success) {
                    toast.success('Collection deleted successfully');
                    const isFromDetails = from.includes(id);
                    navigate(isFromDetails ? `/profile/${user?.username}/collections` : from);
                } else {
                    toast.error(result.error || 'Failed to delete collection');
                    setConfirmModal({ isOpen: false, title: '', message: '', onConfirm: () => { }, variant: 'default', isLoading: false });
                }
            }
        });
    };

    return (
        <div className="min-h-screen bg-surface-canvas">
            <Navbar />
            <main className="mx-auto max-w-4xl px-4 pb-8 pt-32 sm:px-6 lg:px-8">
                <button
                    type="button"
                    onClick={() => navigate(-1)}
                    className="mb-6 flex cursor-pointer items-center rounded-md text-ink-secondary transition-colors hover:text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                >
                    <ArrowLeft size={20} className="mr-2" />
                    Back
                </button>

                <h1 className="mb-8 text-3xl font-bold text-ink-primary">
                    {isEditing ? 'Edit Collection' : 'Create New Collection'}
                </h1>

                <form onSubmit={handleSubmit} className="space-y-8">
                    {/* General Info */}
                    <div className="space-y-4 rounded-xl bg-surface-card p-6">
                        <h2 className="mb-4 text-xl font-semibold text-ink-primary">
                            General Information
                        </h2>

                        <div>
                            <label className="mb-1 block text-sm font-medium text-ink-secondary">
                                Title *
                            </label>
                            <input
                                type="text"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="E.g., Top 10 Horror Games"
                                className="w-full rounded-lg border border-line bg-surface-deep px-4 py-2 text-ink-primary placeholder:text-ink-muted transition-colors hover:border-line-strong focus:border-selection focus:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                                required
                            />
                        </div>

                        <div>
                            <label className="mb-1 block text-sm font-medium text-ink-secondary">
                                Description (Optional)
                            </label>
                            <textarea
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                rows={3}
                                placeholder="Give your collection a description..."
                                className="w-full resize-none rounded-lg border border-line bg-surface-deep px-4 py-2 text-ink-primary placeholder:text-ink-muted transition-colors hover:border-line-strong focus:border-selection focus:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                            />
                        </div>

                        <div className="flex items-center">
                            <input
                                type="checkbox"
                                id="isPublic"
                                checked={isPublic}
                                onChange={(e) => setIsPublic(e.target.checked)}
                                className="h-4 w-4 cursor-pointer rounded border-line bg-surface-deep accent-selection focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                            />
                            <label
                                htmlFor="isPublic"
                                className="ml-2 cursor-pointer text-sm text-ink-primary"
                            >
                                Make this collection public
                            </label>
                        </div>
                    </div>

                    {/* Games Selection */}
                    <div className="rounded-xl bg-surface-card p-6">
                        <h2 className="mb-4 text-xl font-semibold text-ink-primary">Games</h2>

                        {/* Search Input */}
                        <div className="relative mb-6">
                            <div className="relative">
                                <Search
                                    className="absolute left-3 top-1/2 -translate-y-1/2 transform text-ink-muted"
                                    size={20}
                                />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Search and add games..."
                                    className="w-full rounded-lg border border-line bg-surface-deep py-3 pl-10 pr-4 text-ink-primary placeholder:text-ink-muted transition-colors hover:border-line-strong focus:border-selection focus:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                                />
                            </div>

                            {/* Search Results Dropdown */}
                            {searchQuery.trim().length > 2 && (
                                <div className="custom-scrollbar absolute z-10 mt-1 max-h-60 w-full overflow-y-auto rounded-lg border border-line bg-surface-elevated shadow-xl shadow-black/70">
                                    {isSearching ? (
                                        <div className="p-4 text-center text-ink-secondary">
                                            Searching...
                                        </div>
                                    ) : searchResults.length > 0 ? (
                                        searchResults.map((game) => (
                                            <div
                                                key={game.id}
                                                onClick={() => handleAddGame(game)}
                                                className="group/item flex cursor-pointer items-center justify-between border-b border-line-subtle p-3 transition-colors last:border-0 hover:bg-surface-hover"
                                            >
                                                <div className="flex flex-col">
                                                    <div className="flex items-center gap-2">
                                                        <span className="font-medium text-ink-primary">
                                                            {game.name}
                                                        </span>
                                                        {(game.game_type === 0 ||
                                                            game.game_type === undefined) &&
                                                            (game.version_parent || game.parent_game) ? (
                                                            <span className="rounded border border-line bg-surface-card px-1.5 py-0.5 text-[10px] font-bold uppercase leading-none tracking-wider text-ink-secondary">
                                                                Edition
                                                            </span>
                                                        ) : (
                                                            CATEGORIES[game.game_type || 0] && (
                                                                <span className="rounded border border-line bg-surface-card px-1.5 py-0.5 text-[10px] font-bold uppercase leading-none tracking-wider text-ink-secondary">
                                                                    {CATEGORIES[game.game_type || 0]}
                                                                </span>
                                                            )
                                                        )}
                                                    </div>
                                                    <span className="text-xs text-ink-secondary">
                                                        {game.first_release_date
                                                            ? new Date(
                                                                game.first_release_date * 1000
                                                            ).getFullYear()
                                                            : 'TBA'}
                                                    </span>
                                                </div>
                                                <Plus
                                                    size={18}
                                                    className="text-ink-secondary transition-colors group-hover/item:text-action"
                                                />
                                            </div>
                                        ))
                                    ) : (
                                        <div className="p-4 text-center text-ink-secondary">
                                            No games found
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Selected Games List */}
                        <div className="space-y-3">
                            {selectedGames.length === 0 ? (
                                <div className="rounded-lg border border-dashed border-line py-8 text-center text-ink-muted">
                                    No games added yet. Search above to add games to your collection.
                                </div>
                            ) : (
                                selectedGames.map((game, index) => (
                                    <div
                                        key={game.id || game.igdb_game_id}
                                        className="group flex items-center rounded-lg border border-line bg-surface-deep p-3 transition-colors hover:border-line-strong"
                                    >
                                        <div className="mr-3 flex flex-col text-ink-muted">
                                            <button
                                                type="button"
                                                onClick={() => moveGameUp(index)}
                                                disabled={index === 0}
                                                className="cursor-pointer transition-colors hover:text-selection focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:cursor-not-allowed disabled:opacity-20"
                                            >
                                                ▲
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => moveGameDown(index)}
                                                disabled={index === selectedGames.length - 1}
                                                className="cursor-pointer transition-colors hover:text-selection focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:cursor-not-allowed disabled:opacity-20"
                                            >
                                                ▼
                                            </button>
                                        </div>

                                        <div className="mr-4 h-16 w-12 flex-shrink-0 overflow-hidden rounded bg-surface-elevated">
                                            <img
                                                src={getGameCover(game)}
                                                alt={game.name}
                                                className="h-full w-full object-cover"
                                                onError={(e) => {
                                                    e.target.src = PLACEHOLDER_COVER;
                                                }}
                                            />
                                        </div>

                                        <div className="min-w-0 flex-grow">
                                            <h4 className="truncate font-medium text-ink-primary">
                                                {game.name}
                                            </h4>
                                            <p className="text-sm text-ink-secondary">
                                                {game.first_release_date
                                                    ? new Date(
                                                        game.first_release_date * 1000
                                                    ).getFullYear()
                                                    : 'TBA'}
                                            </p>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleRemoveGame(game.id || game.igdb_game_id)
                                            }
                                            className="cursor-pointer rounded-lg p-2 text-ink-secondary opacity-0 transition-all hover:text-rose-400 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus group-hover:opacity-100"
                                            title="Remove game"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                ))
                            )}
                        </div>
                        <div className="mt-4 text-sm tabular-nums text-ink-secondary">
                            Total games: {selectedGames.length}
                        </div>
                    </div>

                    <div className="mt-8 flex items-center justify-between border-t border-line pt-6">
                        <div>
                            {isEditing && (
                                <button
                                    type="button"
                                    onClick={handleDelete}
                                    disabled={saving}
                                    className="flex cursor-pointer items-center rounded-lg px-4 py-2 text-rose-400 transition-colors hover:bg-rose-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    <Trash2 size={18} className="mr-2" />
                                    Delete Collection
                                </button>
                            )}
                        </div>
                        <div className="flex gap-4">
                            <button
                                type="button"
                                onClick={() => navigate(from)}
                                className="cursor-pointer rounded-lg border border-line bg-transparent px-6 py-2 text-ink-primary transition-colors hover:border-line-strong hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={saving}
                                className="cursor-pointer rounded-lg bg-action px-6 py-2 font-semibold text-action-ink transition-colors hover:bg-action-hover active:bg-action-active focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {saving ? 'Saving...' : 'Save Collection'}
                            </button>
                        </div>
                    </div>
                </form>
            </main>

            <ConfirmModal
                isOpen={confirmModal.isOpen}
                title={confirmModal.title}
                message={confirmModal.message}
                variant={confirmModal.variant}
                confirmLabel={confirmModal.confirmLabel}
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
        </div>
    );
};

export default CollectionForm;
