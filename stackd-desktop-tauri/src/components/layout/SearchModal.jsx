import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  X,
  History,
  ArrowRight,
  Compass,
  Sparkles,
  Star,
  CornerDownLeft,
  SearchX,
} from 'lucide-react';
import axios from '../../api/axios';
import { ENDPOINTS } from '../../utils/constants';
import { getGameCover, PLACEHOLDER_COVER } from '../../utils/formatters';

const CATEGORY_BADGES = {
  0: { label: 'MAIN', cls: 'bg-surface-card text-ink-secondary' },
  1: { label: 'DLC', cls: 'bg-selection-bg text-selection' },
  2: { label: 'EXPANSION', cls: 'bg-action-subtle text-action' },
  3: { label: 'BUNDLE', cls: 'bg-status-success/15 text-status-success' },
  4: { label: 'STANDALONE', cls: 'bg-action-subtle text-action' },
  5: { label: 'MOD', cls: 'bg-status-success/15 text-status-success' },
  6: { label: 'EPISODE', cls: 'bg-surface-card text-ink-secondary' },
  7: { label: 'SEASON', cls: 'bg-surface-card text-ink-secondary' },
  8: { label: 'REMAKE', cls: 'bg-selection-bg text-selection' },
  9: { label: 'REMASTER', cls: 'bg-status-success/15 text-status-success' },
  10: { label: 'EXPANDED', cls: 'bg-action-subtle text-action' },
  11: { label: 'PORT', cls: 'bg-status-info/15 text-status-info' },
  12: { label: 'FORK', cls: 'bg-surface-card text-ink-secondary' },
  13: { label: 'PACK', cls: 'bg-surface-card text-ink-secondary' },
  14: { label: 'UPDATE', cls: 'bg-surface-card text-ink-secondary' },
};

const RECENT_SEARCHES_KEY = 'stackd_recent_searches';
const MAX_RECENT_SEARCHES = 6;
const sessionSearchCache = new Map();

const normalizeText = (s) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

const highlightMatch = (text, query) => {
  const q = query.trim();
  if (!q) return text;
  const idx = normalizeText(text).indexOf(normalizeText(q));
  if (idx < 0) return text;
  return (
    <>
      {text.slice(0, idx)}
      <span className="font-bold text-selection">{text.slice(idx, idx + q.length)}</span>
      {text.slice(idx + q.length)}
    </>
  );
};

const SearchModal = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [recentSearches, setRecentSearches] = useState([]);
  const [liveStatus, setLiveStatus] = useState('');

  const navigate = useNavigate();
  const dialogRef = useRef(null);
  const inputRef = useRef(null);
  const listRef = useRef(null);
  const lastFocusedRef = useRef(null);

  // Cargar historial reciente y gestionar foco al abrir/cerrar
  useEffect(() => {
    if (!isOpen) return;

    lastFocusedRef.current = document.activeElement;
    try {
      const saved = JSON.parse(localStorage.getItem(RECENT_SEARCHES_KEY) || '[]');
      setRecentSearches(Array.isArray(saved) ? saved : []);
    } catch {
      setRecentSearches([]);
    }

    setQuery('');
    setResults([]);
    setActiveIndex(0);
    setLiveStatus('');

    document.body.style.overflow = 'hidden';
    const frame = requestAnimationFrame(() => {
      inputRef.current?.focus();
    });

    return () => {
      cancelAnimationFrame(frame);
      document.body.style.overflow = '';
      lastFocusedRef.current?.focus?.();
    };
  }, [isOpen]);

  const saveRecentSearch = useCallback((term) => {
    const clean = term.trim();
    if (!clean) return;
    setRecentSearches((prev) => {
      const updated = [clean, ...prev.filter((item) => item.toLowerCase() !== clean.toLowerCase())].slice(
        0,
        MAX_RECENT_SEARCHES
      );
      try {
        localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
      } catch {
        // Ignorar errores de cuota
      }
      return updated;
    });
  }, []);

  const removeRecentSearch = (e, term) => {
    e.stopPropagation();
    const updated = recentSearches.filter((item) => item !== term);
    setRecentSearches(updated);
    try {
      localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
    } catch {
      // Ignorar
    }
  };

  const clearAllRecents = () => {
    setRecentSearches([]);
    try {
      localStorage.removeItem(RECENT_SEARCHES_KEY);
    } catch {
      // Ignorar
    }
  };

  // Búsqueda con debounce, caché en sesión y AbortController
  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      setLoading(false);
      setActiveIndex(0);
      setLiveStatus('');
      return;
    }

    const cacheKey = trimmed.toLowerCase();
    if (sessionSearchCache.has(cacheKey)) {
      const cached = sessionSearchCache.get(cacheKey);
      setResults(cached);
      setLoading(false);
      setActiveIndex(0);
      setLiveStatus(
        cached.length ? `${cached.length} results for ${trimmed}` : `No results for ${trimmed}`
      );
      return;
    }

    const controller = new AbortController();
    setLoading(true);

    const timeoutId = setTimeout(async () => {
      try {
        const response = await axios.get(
          `${ENDPOINTS.GAMES.SEARCH}?query=${encodeURIComponent(trimmed)}`,
          { signal: controller.signal }
        );
        const games = (response.data?.games || []).slice(0, 8);
        sessionSearchCache.set(cacheKey, games);
        setResults(games);
        setActiveIndex(0);
        setLiveStatus(
          games.length ? `${games.length} results for ${trimmed}` : `No results for ${trimmed}`
        );
      } catch (error) {
        if (error.name !== 'CanceledError' && error.code !== 'ERR_CANCELED') {
          console.error('Search error:', error);
          setResults([]);
          setActiveIndex(0);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 240);

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [query]);

  // Lista unificada de ítems navegables con teclado
  const navigableItems = useMemo(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      return recentSearches.map((term) => ({ type: 'recent', term }));
    }
    if (loading) return [];
    return [
      ...results.map((game) => ({ type: 'game', game })),
      { type: 'explore', term: trimmed },
    ];
  }, [query, recentSearches, loading, results]);

  // Scroll automático al elemento activo
  useEffect(() => {
    if (activeIndex < 0 || !listRef.current) return;
    const el = listRef.current.querySelector(`#search-opt-${activeIndex}`);
    el?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex]);

  const handleSelectGame = useCallback(
    (game) => {
      saveRecentSearch(query.trim() || game.name);
      navigate(`/game/${game.slug || game.id}`);
      onClose();
    },
    [navigate, onClose, query, saveRecentSearch]
  );

  const handleExploreAll = useCallback(
    (searchTerm) => {
      const clean = (searchTerm ?? query).trim();
      if (!clean) return;
      saveRecentSearch(clean);
      navigate(`/explore?search=${encodeURIComponent(clean)}`);
      onClose();
    },
    [navigate, onClose, query, saveRecentSearch]
  );

  const chooseIndex = useCallback(
    (index) => {
      const target = navigableItems[index];
      if (!target) return;
      if (target.type === 'recent') {
        setQuery(target.term);
        setActiveIndex(0);
        inputRef.current?.focus();
        return;
      }
      if (target.type === 'game') {
        handleSelectGame(target.game);
        return;
      }
      if (target.type === 'explore') {
        handleExploreAll(target.term);
      }
    },
    [navigableItems, handleSelectGame, handleExploreAll]
  );

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
      return;
    }

    if (e.key === 'ArrowDown' && navigableItems.length > 0) {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % navigableItems.length);
      return;
    }

    if (e.key === 'ArrowUp' && navigableItems.length > 0) {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + navigableItems.length) % navigableItems.length);
      return;
    }

    if (e.key === 'Enter' && document.activeElement === inputRef.current) {
      e.preventDefault();
      if (navigableItems.length > 0 && activeIndex >= 0) {
        chooseIndex(activeIndex);
      } else if (query.trim()) {
        handleExploreAll(query);
      }
      return;
    }

    // Trampa de foco dentro del diálogo
    if (e.key === 'Tab' && dialogRef.current) {
      const focusables = [
        ...dialogRef.current.querySelectorAll('button:not([tabindex="-1"]), input'),
      ].filter((el) => el.offsetParent !== null);
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  if (!isOpen) return null;

  const trimmedQuery = query.trim();

  return (
    <div
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 backdrop-blur-sm sm:p-6 sm:pt-[9vh]"
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Search Stackd"
        onKeyDown={handleKeyDown}
        className="flex h-dvh w-full max-w-2xl flex-col overflow-hidden bg-surface-elevated text-ink-primary shadow-2xl shadow-black/70 sm:h-auto sm:max-h-[78vh] sm:rounded-3xl"
      >
        {/* Campo de búsqueda */}
        <div className="flex items-center gap-3 px-4 py-3 sm:px-5">
          <Search className="h-5 w-5 shrink-0 text-ink-secondary" />
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls="search-results-list"
            aria-autocomplete="list"
            aria-activedescendant={
              navigableItems.length > 0 ? `search-opt-${activeIndex}` : ''
            }
            autoComplete="off"
            spellCheck={false}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search games, DLCs, mods..."
            aria-label="Search games"
            className="h-11 min-w-0 flex-1 bg-transparent text-base text-ink-primary placeholder:text-ink-muted focus:outline-none"
          />

          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setResults([]);
                setActiveIndex(0);
                inputRef.current?.focus();
              }}
              aria-label="Clear search"
              className="grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-lg text-ink-secondary transition-colors hover:bg-surface-hover hover:text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
            >
              <X className="h-4 w-4" />
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="h-9 shrink-0 cursor-pointer rounded-lg bg-surface-card px-2.5 text-xs font-medium text-ink-secondary transition-colors hover:bg-surface-hover hover:text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
          >
            Esc
          </button>
        </div>

        {/* Separador sutil del input */}
        <div className="h-px bg-line-subtle" />

        {/* Contenido / Listbox */}
        <div
          ref={listRef}
          id="search-results-list"
          role="listbox"
          aria-label="Results"
          className="custom-scrollbar min-h-0 flex-1 overflow-y-auto p-2 sm:p-3"
        >
          {/* ESTADO INICIAL: Accesos rápidos + Búsquedas recientes */}
          {!trimmedQuery && (
            <>
              <div className="grid gap-2 p-1 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => {
                    navigate('/explore');
                    onClose();
                  }}
                  className="group flex cursor-pointer items-center gap-3 rounded-2xl bg-surface-card p-3.5 text-left transition-colors hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                >
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-selection-bg text-selection">
                    <Compass className="h-5 w-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-ink-primary">
                      Explore catalog
                    </span>
                    <span className="block text-xs text-ink-secondary">
                      Discover thousands of games
                    </span>
                  </span>
                  <ArrowRight className="h-4 w-4 text-ink-secondary transition-transform group-hover:translate-x-0.5 group-hover:text-ink-primary" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    navigate('/recommendations');
                    onClose();
                  }}
                  className="group flex cursor-pointer items-center gap-3 rounded-2xl bg-surface-card p-3.5 text-left transition-colors hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                >
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-status-success/15 text-status-success">
                    <Sparkles className="h-5 w-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-ink-primary">
                      Recommendations
                    </span>
                    <span className="block text-xs text-ink-secondary">
                      Picked based on your library
                    </span>
                  </span>
                  <ArrowRight className="h-4 w-4 text-ink-secondary transition-transform group-hover:translate-x-0.5 group-hover:text-ink-primary" />
                </button>
              </div>

              {recentSearches.length > 0 ? (
                <>
                  <div className="mt-3 flex items-center justify-between px-3 pb-1.5">
                    <h2 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                      Recent searches
                    </h2>
                    <button
                      type="button"
                      onClick={clearAllRecents}
                      className="cursor-pointer rounded-md px-1.5 py-1 text-xs font-medium text-ink-secondary transition-colors hover:text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                    >
                      Clear all
                    </button>
                  </div>

                  {recentSearches.map((term, idx) => {
                    const isSelected = activeIndex === idx;
                    return (
                      <div
                        key={term}
                        id={`search-opt-${idx}`}
                        role="option"
                        aria-selected={isSelected}
                        onMouseMove={() => {
                          if (activeIndex !== idx) setActiveIndex(idx);
                        }}
                        onClick={() => chooseIndex(idx)}
                        className={`group flex w-full cursor-pointer items-center gap-3 rounded-2xl p-2.5 text-left transition-colors ${isSelected ? 'bg-selection-bg' : 'hover:bg-surface-hover'
                          }`}
                      >
                        <span
                          className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl transition-colors ${isSelected
                            ? 'bg-selection/20 text-selection'
                            : 'bg-surface-card text-ink-secondary'
                            }`}
                        >
                          <History className="h-[18px] w-[18px]" />
                        </span>
                        <span className="min-w-0 flex-1 truncate text-sm font-medium text-ink-primary">
                          {term}
                        </span>
                        <button
                          type="button"
                          tabIndex={-1}
                          onClick={(e) => removeRecentSearch(e, term)}
                          aria-label={`Remove "${term}" from recent searches`}
                          className="grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-lg text-ink-secondary opacity-60 transition-colors hover:bg-surface-card hover:text-ink-primary hover:opacity-100"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    );
                  })}
                </>
              ) : (
                <p className="px-3 py-8 text-center text-sm text-ink-secondary">
                  No recent searches yet.
                </p>
              )}
            </>
          )}

          {/* SKELETON MIENTRAS BUSCA */}
          {trimmedQuery && loading && (
            <div className="space-y-1.5 p-1">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div
                  key={idx}
                  className="flex animate-pulse items-center gap-3 rounded-2xl p-2.5"
                >
                  <div className="h-14 w-11 shrink-0 rounded-lg bg-surface-card" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-1/2 rounded bg-surface-card" />
                    <div className="h-3 w-1/3 rounded bg-surface-card/70" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* RESULTADOS DE BÚSQUEDA */}
          {trimmedQuery && !loading && (
            <>
              {results.length > 0 ? (
                <>
                  <h2 className="px-3 pb-1.5 pt-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                    Games · {results.length}
                  </h2>

                  {results.map((game, idx) => {
                    const isSelected = activeIndex === idx;
                    const releaseYear = game.first_release_date
                      ? new Date(game.first_release_date * 1000).getUTCFullYear()
                      : null;
                    const primaryGenre = game.genres?.[0]?.name;
                    const platforms = game.platforms?.slice(0, 3) || [];
                    const extraPlatforms = (game.platforms?.length || 0) - 3;

                    const isEdition =
                      (game.game_type === 0 || game.game_type === undefined) &&
                      (game.version_parent || game.parent_game);

                    const badge = isEdition
                      ? {
                        label: 'EDITION',
                        cls: 'bg-status-success/15 text-status-success',
                      }
                      : CATEGORY_BADGES[game.game_type || 0];

                    return (
                      <div
                        key={game.id}
                        id={`search-opt-${idx}`}
                        role="option"
                        aria-selected={isSelected}
                        onMouseMove={() => {
                          if (activeIndex !== idx) setActiveIndex(idx);
                        }}
                        onClick={() => chooseIndex(idx)}
                        className={`flex w-full cursor-pointer items-center gap-3 rounded-2xl p-2.5 text-left transition-colors ${isSelected ? 'bg-selection-bg' : 'hover:bg-surface-hover'
                          }`}
                      >
                        <img
                          src={getGameCover(game)}
                          alt={game.name}
                          className="h-14 w-11 shrink-0 rounded-lg bg-surface-card object-cover"
                          onError={(e) => {
                            e.target.src = PLACEHOLDER_COVER;
                          }}
                        />

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="min-w-0 truncate text-sm font-semibold text-ink-primary">
                              {highlightMatch(game.name, query)}
                            </span>
                            {badge && badge.label !== 'MAIN' && (
                              <span
                                className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-bold tracking-wide ${badge.cls}`}
                              >
                                {badge.label}
                              </span>
                            )}
                          </div>

                          <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-ink-secondary">
                            {releaseYear && (
                              <span className="tabular-nums">{releaseYear}</span>
                            )}
                            {releaseYear && primaryGenre && (
                              <span aria-hidden="true">·</span>
                            )}
                            {primaryGenre && <span>{primaryGenre}</span>}
                          </div>

                          {platforms.length > 0 && (
                            <div className="mt-1.5 flex flex-wrap gap-1">
                              {platforms.map((p) => (
                                <span
                                  key={p.id || p.name}
                                  className="rounded bg-surface-card px-1.5 py-0.5 text-[10px] font-medium text-ink-secondary"
                                >
                                  {p.name}
                                </span>
                              ))}
                              {extraPlatforms > 0 && (
                                <span className="rounded bg-surface-card px-1.5 py-0.5 text-[10px] font-medium text-ink-secondary">
                                  +{extraPlatforms}
                                </span>
                              )}
                            </div>
                          )}
                        </div>

                        <div className="ml-2 flex shrink-0 items-center gap-3">
                          {game.rating ? (
                            <span className="inline-flex items-center gap-1 rounded-md bg-selection-bg px-2 py-0.5 text-xs font-bold tabular-nums text-selection">
                              <Star className="h-3 w-3 fill-selection" />
                              {Math.round(game.rating)}
                            </span>
                          ) : null}
                          <CornerDownLeft
                            className={`hidden h-4 w-4 shrink-0 transition-colors sm:block ${isSelected ? 'text-selection' : 'text-ink-muted'
                              }`}
                            aria-hidden="true"
                          />
                        </div>
                      </div>
                    );
                  })}
                </>
              ) : (
                <div className="px-3 py-8 text-center">
                  <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-surface-card text-ink-secondary">
                    <SearchX className="h-5 w-5" />
                  </span>
                  <p className="mt-3 text-sm font-semibold text-ink-primary">
                    No results found for “{trimmedQuery}”
                  </p>
                  <p className="mt-1 text-sm text-ink-secondary">
                    Try searching in Explore to browse the full database.
                  </p>
                </div>
              )}

              {/* Fila final: continuar en Explore */}
              {(() => {
                const exploreIdx = results.length;
                const isExploreSelected = activeIndex === exploreIdx;
                return (
                  <>
                    <div className="mx-1 mt-2 pt-1" />
                    <div
                      id={`search-opt-${exploreIdx}`}
                      role="option"
                      aria-selected={isExploreSelected}
                      onMouseMove={() => {
                        if (activeIndex !== exploreIdx) setActiveIndex(exploreIdx);
                      }}
                      onClick={() => chooseIndex(exploreIdx)}
                      className={`flex w-full cursor-pointer items-center gap-3 rounded-2xl p-2.5 text-left transition-colors ${isExploreSelected
                        ? 'bg-selection-bg'
                        : 'hover:bg-surface-hover'
                        }`}
                    >
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-selection-bg text-selection">
                        <Compass className="h-5 w-5" />
                      </span>
                      <span className="min-w-0 flex-1 truncate text-sm text-ink-secondary">
                        Search{' '}
                        <span className="font-semibold text-ink-primary">
                          “{trimmedQuery}”
                        </span>{' '}
                        in Explore
                      </span>
                      <span className="hidden shrink-0 text-xs text-ink-secondary sm:inline">
                        View all results
                      </span>
                      <ArrowRight
                        className={`h-4 w-4 shrink-0 transition-colors ${isExploreSelected ? 'text-selection' : 'text-ink-secondary'
                          }`}
                      />
                    </div>
                  </>
                );
              })()}
            </>
          )}
        </div>

        {/* Pie con atajos de teclado */}
        <div className="hidden items-center gap-4 bg-surface-deep/70 px-5 py-2.5 text-xs text-ink-secondary sm:flex">
          <span className="flex items-center gap-1.5">
            <kbd className="rounded bg-surface-card px-1.5 py-0.5 text-ink-primary">
              ↑
            </kbd>
            <kbd className="rounded bg-surface-card px-1.5 py-0.5 text-ink-primary">
              ↓
            </kbd>
            navigate
          </span>
          <span className="flex items-center gap-1.5">
            <kbd className="rounded bg-surface-card px-1.5 py-0.5 text-ink-primary">
              ↵
            </kbd>
            open
          </span>
          {trimmedQuery && !loading && (
            <span className="ml-auto tabular-nums" aria-hidden="true">
              {results.length} {results.length === 1 ? 'result' : 'results'}
            </span>
          )}
        </div>
      </div>

      {/* Región accesible para lectores de pantalla */}
      <div className="sr-only" role="status" aria-live="polite">
        {liveStatus}
      </div>
    </div>
  );
};

export default SearchModal;