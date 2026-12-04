import { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { invoke, isTauri } from '@tauri-apps/api/core';
import {
  Clock, ArrowLeft, Building2, Calendar, Check, Plus, ShoppingCart,
  Info, Play, Trash2, Archive, Heart, Compass, MessageSquare, FolderPlus,
  LayoutDashboard, Image as ImageIcon, Layers, Pencil, Globe, Share2,
  Swords, Gem, Crown, Trophy, Settings, FolderSearch, CheckCircle2
} from 'lucide-react';
import SteamAchievementsTab from '../components/games/SteamAchievementsTab';
import SteamStoreCard from '../components/games/SteamStoreCard';
import GameSettingsModal from '../components/games/GameSettingsModal';
import SteamIcon from '../assets/steam-icon.svg?react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useGames } from '../hooks/useGames';
import { useGameLikes } from '../hooks/useGameLikes';
import useSEO from '../hooks/useSEO';
import axios from '../api/axios';
import { ENDPOINTS } from '../utils/constants';
import { getLinkedExecutable } from '../utils/localExecutables';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import NotFound from '../pages/NotFound';
import GameDetailsSkeleton from '../components/games/GameDetailsSkeleton';
import StarRating from '../components/games/StarRating';
import { getGameBanner, getGameCover, formatIGDBImage, formatReleaseDate } from '../utils/formatters';
import AddToCollectionModal from '../components/collections/AddToCollectionModal';
import ReviewsPanel from '../components/reviews/ReviewsPanel';
import ReviewModal from '../components/reviews/ReviewModal';
import reviewService from '../api/review.service';
import ScreenshotLightbox from '../components/games/ScreenshotLightbox';
import { getAgeRatingImage } from '../utils/ageRatings';
import {
  FaArrowUpRightFromSquare, FaNewspaper, FaWikipediaW, FaFacebook,
  FaTwitch, FaInstagram, FaYoutube, FaApple, FaAndroid, FaSteam,
  FaReddit, FaItchIo, FaDiscord, FaXTwitter, FaXbox, FaPlaystation
} from 'react-icons/fa6';
import { SiEpicgames, SiGogdotcom } from 'react-icons/si';
import { BsNintendoSwitch } from 'react-icons/bs';

// ─── Constants ───────────────────────────────────────────────────────────────
const STATUSES = [
  { id: 'playing', label: 'Playing', Icon: Play, color: 'bg-blue-600 hover:bg-blue-500', activeRing: 'ring-blue-400' },
  { id: 'completed', label: 'Completed', Icon: Check, color: 'bg-emerald-600 hover:bg-emerald-500', activeRing: 'ring-emerald-400' },
  { id: 'wishlist', label: 'Wishlist', Icon: ShoppingCart, color: 'bg-cyan-600 hover:bg-cyan-500', activeRing: 'ring-cyan-400' },
  { id: 'backlog', label: 'Backlog', Icon: Archive, color: 'bg-purple-600 hover:bg-purple-500', activeRing: 'ring-purple-400' },
  { id: 'dropped', label: 'Dropped', Icon: Trash2, color: 'bg-rose-600 hover:bg-rose-500', activeRing: 'ring-rose-400' },
];

const GAME_CATEGORIES = {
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
  14: 'Update',
};

const TABS = [
  { id: 'stats', label: 'Stats', icon: LayoutDashboard },
  { id: 'achievements', label: 'Achievements', icon: Trophy },
  { id: 'gallery', label: 'Gallery', icon: ImageIcon },
  { id: 'details', label: 'Details', icon: Info },
  { id: 'similar', label: 'Similar', icon: Compass },
];

// ─── Pure helpers (defined once, not per render) ──────────────────────────────
const formatNumber = (num) => {
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
  return num.toString();
};

const renderStars = (rating) => {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5;
  return '★'.repeat(full) + (half ? '½' : '') + '☆'.repeat(5 - full - (half ? 1 : 0));
};

const getWebsiteInfo = (website) => {
  const categoryId = website.category || website.type;
  switch (categoryId) {
    case 1: return { Icon: FaArrowUpRightFromSquare, label: 'Official Website', color: 'text-action hover:text-action-hover hover:underline' };
    case 2: return { Icon: FaNewspaper, label: 'Wiki', color: 'text-ink-secondary hover:text-ink-primary' };
    case 3: return { Icon: FaWikipediaW, label: 'Wikipedia', color: 'text-ink-secondary hover:text-ink-primary' };
    case 4: return { Icon: FaFacebook, label: 'Facebook', color: 'text-ink-secondary hover:text-[#1877F2]' };
    case 5: return { Icon: FaXTwitter, label: 'X (Twitter)', color: 'text-ink-secondary hover:text-ink-primary' };
    case 6: return { Icon: FaTwitch, label: 'Twitch', color: 'text-ink-secondary hover:text-[#9146FF]' };
    case 8: return { Icon: FaInstagram, label: 'Instagram', color: 'text-ink-secondary hover:text-[#E4405F]' };
    case 9: return { Icon: FaYoutube, label: 'YouTube', color: 'text-ink-secondary hover:text-[#FF0000]' };
    case 10: return { Icon: FaApple, label: 'iPhone', color: 'text-ink-secondary hover:text-ink-primary' };
    case 11: return { Icon: FaApple, label: 'iPad', color: 'text-ink-secondary hover:text-ink-primary' };
    case 12: return { Icon: FaAndroid, label: 'Android', color: 'text-ink-secondary hover:text-[#3DDC84]' };
    case 13: return { Icon: FaSteam, label: 'Steam', color: 'text-ink-secondary hover:text-[#00adee]' };
    case 14: return { Icon: FaReddit, label: 'Reddit', color: 'text-ink-secondary hover:text-[#FF4500]' };
    case 15: return { Icon: FaItchIo, label: 'Itch.io', color: 'text-ink-secondary hover:text-[#FA5C5C]' };
    case 16: return { Icon: SiEpicgames, label: 'Epic Games', color: 'text-ink-secondary hover:text-ink-primary' };
    case 17: return { Icon: SiGogdotcom, label: 'GOG', color: 'text-ink-secondary hover:text-[#8b22a8]' };
    case 18: return { Icon: FaDiscord, label: 'Discord', color: 'text-ink-secondary hover:text-[#5865F2]' };
    default: {
      const url = website.url;
      const hostname = new URL(url).hostname;

      if (hostname.includes('xbox.com')) return { Icon: FaXbox, label: 'Xbox', color: 'text-ink-secondary hover:text-[#107C10]' };
      if (hostname.includes('playstation.com') || hostname.includes('playstation.net')) return { Icon: FaPlaystation, label: 'PlayStation', color: 'text-ink-secondary hover:text-[#0070D1]' };
      if (hostname.includes('nintendo.com')) return { Icon: BsNintendoSwitch, label: 'Nintendo', color: 'text-ink-secondary hover:text-[#E60012]' };

      let label = hostname.replace('www.', '');
      return { Icon: FaArrowUpRightFromSquare, label, color: 'text-ink-secondary hover:text-ink-primary' };
    }
  }
};

// ─── Main page ────────────────────────────────────────────────────────────────
const GameDetails = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { addGame, updateGame, deleteGame, getUserGames } = useGames();
  const inDesktopApp = useMemo(() => {
    try {
      return isTauri();
    } catch {
      return false;
    }
  }, []);

  const [game, setGame] = useState(null);
  const [userGame, setUserGame] = useState(null);
  const [gameStats, setGameStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [saving, setSaving] = useState(false);
  const [isCollectionModalOpen, setIsCollectionModalOpen] = useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [linkedExe, setLinkedExe] = useState(null);
  const [isSteamInstalled, setIsSteamInstalled] = useState(false);
  const [myReview, setMyReview] = useState(null);
  const [smartSimilarGames, setSmartSimilarGames] = useState([]);
  const [loadingSimilar, setLoadingSimilar] = useState(false);
  const [banner, setBanner] = useState(null);
  const [activeTab, setActiveTab] = useState('stats');
  const [lightboxState, setLightboxState] = useState({ isOpen: false, index: 0 });

  // ── SEO ──────────────────────────────────────────────────────────────────
  const seoDescription = useMemo(() => {
    if (!game) return undefined;
    const parts = [game.name];
    const dev = game?.involved_companies?.find(ic => ic.developer)?.company?.name;
    if (dev) parts.push(`by ${dev}`);
    if (game.genres?.length) parts.push(`— ${game.genres.map(g => g.name).join(', ')}`);
    const base = parts.join(' ');
    const summary = game.summary || game.storyline || '';
    return summary ? `${base}. ${summary.slice(0, 150)}` : base;
  }, [game]);

  const seoImage = useMemo(() => game ? getGameCover(game) : undefined, [game]);

  useSEO({ title: game?.name, description: seoDescription, image: seoImage });

  // ── JSON-LD Structured Data ─────────────────────────────────────────────
  useEffect(() => {
    if (!game) return;
    const jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'VideoGame',
      name: game.name,
      ...(game.summary && { description: game.summary }),
      ...(game.first_release_date && { datePublished: new Date(game.first_release_date * 1000).toISOString().split('T')[0] }),
      ...(game.genres?.length && { genre: game.genres.map(g => g.name) }),
      ...(game.platforms?.length && { gamePlatform: game.platforms.map(p => p.name) }),
      ...(game.involved_companies?.find(ic => ic.developer) && {
        author: { '@type': 'Organization', name: game.involved_companies.find(ic => ic.developer).company.name },
      }),
      ...(game.rating && { aggregateRating: { '@type': 'AggregateRating', ratingValue: Math.round(game.rating), bestRating: 100 } }),
      ...(seoImage && { image: seoImage }),
    };
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(jsonLd);
    document.head.appendChild(script);
    return () => { document.head.removeChild(script); };
  }, [game, seoImage]);

  // ── Scroll to top on page load / slug change ─────────────────────────────
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [slug]);

  // ── Fetch Game Data ──────────────────────────────────────────────────────
  useEffect(() => {
    let isMounted = true;
    const fetchGameData = async () => {
      setLoading(true);
      setError(null);
      setNotFound(false);
      try {
        const gameRes = await axios.get(`${ENDPOINTS.GAMES.SEARCH.replace('/search', '')}/igdb/${slug}`);
        if (!isMounted) return;
        const gameData = gameRes.data.game;
        setGame(gameData);
        setBanner(getGameBanner(gameData));
      } catch (err) {
        if (!isMounted) return;
        console.error('Error loading game:', err);
        setNotFound(true);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchGameData();
    return () => {
      isMounted = false;
      setBanner(null);
    };
  }, [slug]);

  useEffect(() => {
    if (activeTab !== 'similar' || !game?.id) return;

    let cancelled = false;
    const fetchSmartSimilar = async () => {
      setLoadingSimilar(true);
      try {
        const res = await axios.get(ENDPOINTS.GAMES.RECOMMENDATIONS, {
          params: {
            mode: 'because_you_played',
            seedGameId: game.id,
            limit: 10,
          },
        });
        if (!cancelled) {
          const recs = res.data?.games || [];
          setSmartSimilarGames(recs.length > 0 ? recs : (game.similar_games || []));
        }
      } catch {
        if (!cancelled) {
          setSmartSimilarGames(game.similar_games || []);
        }
      } finally {
        if (!cancelled) setLoadingSimilar(false);
      }
    };

    fetchSmartSimilar();
    return () => { cancelled = true; };
  }, [activeTab, game?.id, isAuthenticated]);

  // ── Fetch User Game ──────────────────────────────────────────────────────
  const fetchUserGame = useCallback(async () => {
    if (!isAuthenticated || !game?.id) {
      setUserGame(null);
      setMyReview(null);
      return;
    }
    try {
      const userRes = await getUserGames();
      if (userRes.success) {
        const found = userRes.data.find((g) => g.igdb_game_id === game.id);
        setUserGame(found || null);
      }

      const reviewData = await reviewService.getMyReview(game.id);
      setMyReview(reviewData || null);
    } catch (err) {
      console.error('Error loading user game or review:', err);
    }
  }, [game?.id, isAuthenticated, getUserGames]);

  useEffect(() => {
    fetchUserGame();
  }, [fetchUserGame]);

  // ── Refresh local executable & Steam install status (Tauri) ──────────────
  const refreshLocalInstallState = useCallback(async () => {
    if (!inDesktopApp || !game?.id) {
      setLinkedExe(null);
      setIsSteamInstalled(false);
      return;
    }
    setLinkedExe(getLinkedExecutable(game.id));
    const appId = Number(userGame?.steam_appid || game?.steam_appid || 0);
    if (appId > 0) {
      try {
        const ids = await invoke('get_installed_steam_appids');
        setIsSteamInstalled(ids.map(Number).includes(appId));
      } catch {
        setIsSteamInstalled(false);
      }
    } else {
      setIsSteamInstalled(false);
    }
  }, [inDesktopApp, game?.id, game?.steam_appid, userGame?.steam_appid]);

  useEffect(() => {
    refreshLocalInstallState();
  }, [refreshLocalInstallState, isSettingsModalOpen]);

  // ── Fetch Community Stats ─────────────────────────────────────────────────
  const fetchStats = useCallback(async () => {
    if (!game?.id) return;
    try {
      const res = await axios.get(ENDPOINTS.GAMES.GAME_STATS(game.id));
      setGameStats(res.data.stats);
    } catch (err) {
      console.error('Error loading game stats:', err);
    }
  }, [game?.id]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  // ── Derived values ────────────────────────────────────────────────────────
  const cover = useMemo(() => game ? getGameCover(game) : null, [game]);
  const igdbScore = useMemo(() => game?.rating ? Math.round(game.rating) : null, [game]);
  const developer = useMemo(() => game?.involved_companies
    ?.filter((ic) => ic.developer)
    .map((ic) => ic.company.name)
    .join(', ') || null, [game]);
  const publisher = useMemo(() => game?.involved_companies
    ?.filter((ic) => ic.publisher)
    .map((ic) => ic.company.name)
    .join(', ') || null, [game]);
  const screenshots = useMemo(() => game?.screenshots?.slice(0, 9) ?? [], [game]);
  const summary = useMemo(() => game?.summary || game?.storyline, [game]);
  const isUnreleased = useMemo(() => {
    if (!game?.first_release_date) return true;
    const releaseThreshold = (game.first_release_date * 1000) + (12 * 60 * 60 * 1000);
    return releaseThreshold > Date.now();
  }, [game]);

  const categoryName = useMemo(() => {
    if (!game) return null;
    return GAME_CATEGORIES[game.game_type] || null;
  }, [game]);

  const parentGame = useMemo(() => {
    return game?.version_parent || game?.parent_game || null;
  }, [game]);

  const settingsModalItem = useMemo(() => {
    if (!game) return null;
    if (userGame) {
      return {
        ...userGame,
        game_details: userGame.game_details || game,
      };
    }
    return {
      igdb_game_id: game.id,
      name: game.name,
      status: 'backlog',
      game_details: game,
    };
  }, [game, userGame]);

  // ── Handlers ─────────────────────────────────────────────────────────────
  const handleStatusSelect = useCallback(async (statusId, { openSettingsAfter = false } = {}) => {
    if (!isAuthenticated) { navigate('/login'); return; }
    if (!game?.id) return;
    setSaving(true);
    try {
      if (statusId === null) {
        const result = await deleteGame(game.id);
        if (result.success) {
          toast.success('Removed from your list');
          setUserGame(null);
          window.dispatchEvent(new Event('stackd:library-updated'));
        } else {
          toast.error('Error removing game');
        }
      } else if (userGame) {
        const result = await updateGame(game.id, statusId, userGame.rating);
        if (result.success) {
          toast.success(`Status updated to "${statusId}"`);
          setUserGame((prev) => ({ ...prev, status: statusId }));
          window.dispatchEvent(new Event('stackd:library-updated'));
          if (openSettingsAfter) setIsSettingsModalOpen(true);
        } else {
          toast.error('Error updating status');
        }
      } else {
        const result = await addGame(game.id, statusId);
        if (result.success) {
          toast.success('Added to your library!');
          const refreshed = await getUserGames();
          if (refreshed.success) {
            const found = refreshed.data.find((g) => g.igdb_game_id === game.id);
            setUserGame(found || null);
          }
          window.dispatchEvent(new Event('stackd:library-updated'));
          if (openSettingsAfter) setIsSettingsModalOpen(true);
        } else {
          toast.error('Error adding game');
        }
      }
    } finally {
      setSaving(false);
      fetchStats();
    }
  }, [isAuthenticated, userGame, game?.id, addGame, updateGame, deleteGame, getUserGames, navigate, fetchStats]);

  const handleLaunchGame = useCallback(async () => {
    if (!inDesktopApp || !game) return;
    const gameTitle = game.name || '';
    const appId = Number(userGame?.steam_appid || game?.steam_appid || 0);

    if (linkedExe?.exePath) {
      try {
        await invoke('launch_local_executable', { exePath: linkedExe.exePath });
        if (userGame && ['backlog', 'wishlist'].includes(userGame.status)) {
          await updateGame(game.id, 'playing', userGame.rating);
          setUserGame((prev) => (prev ? { ...prev, status: 'playing' } : prev));
          window.dispatchEvent(new Event('stackd:library-updated'));
        }
        toast.success(`Launching ${gameTitle}...`);
      } catch (err) {
        toast.error(typeof err === 'string' ? err : 'Failed to launch executable');
      }
      return;
    }

    if (appId > 0 && isSteamInstalled) {
      if (userGame && ['backlog', 'wishlist'].includes(userGame.status)) {
        await updateGame(game.id, 'playing', userGame.rating);
        setUserGame((prev) => (prev ? { ...prev, status: 'playing' } : prev));
        window.dispatchEvent(new Event('stackd:library-updated'));
      }
      window.location.href = `steam://rungameid/${appId}`;
      toast.success(`Launching ${gameTitle} on Steam...`);
      return;
    }

    setIsSettingsModalOpen(true);
  }, [inDesktopApp, game, userGame, linkedExe, isSteamInstalled, updateGame]);

  const handleRatingChange = useCallback(async (rating) => {
    if (!isAuthenticated || !userGame || !game?.id) return;
    setSaving(true);
    try {
      const result = await updateGame(game.id, userGame.status, rating);
      if (result.success) {
        toast.success(`Rating saved: ${rating}`);
        setUserGame((prev) => ({ ...prev, rating }));
      } else {
        toast.error('Error saving rating');
      }
    } finally {
      setSaving(false);
      fetchStats();
    }
  }, [isAuthenticated, userGame, game?.id, updateGame, fetchStats]);

  const handleReviewUpdated = useCallback(() => {
    fetchStats();
    fetchUserGame();
  }, [fetchStats, fetchUserGame]);

  const handleAddToCollectionClick = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      toast.error('Log in to add games to your collection');
      return;
    }

    setIsCollectionModalOpen(true);
  }, [isAuthenticated]);

  const handleWriteReviewClick = useCallback(() => {
    if (!isAuthenticated) {
      toast.error('Sign in to share your review!');
      return;
    }
    if (isUnreleased) {
      toast.error("Seriously, have you played this game yet?");
      return;
    }
    setIsReviewModalOpen(true);
  }, [isAuthenticated, isUnreleased]);

  const handleShare = useCallback(async () => {
    const url = window.location.href;

    try {
      await navigator.clipboard.writeText(url);
      toast.success('Link copied to clipboard!', {
        icon: '🔗',
        style: {
          borderRadius: '12px',
          background: 'var(--bg-surface-elevated)',
          color: 'var(--text-primary)',
          border: '1px solid var(--border-default)'
        }
      });
    } catch (err) {
      if (err.name !== 'AbortError' && err.name !== 'NotAllowedError') {
        console.error('Error copying to clipboard:', err);
      }
    }
  }, []);

  // ── Loading / error states ────────────────────────────────────────────────
  if (loading) {
    return <GameDetailsSkeleton />;
  }

  if (error || notFound || !game || !game.name) {
    return <NotFound />;
  }

  const focusClasses = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus';
  const canLaunchDirectly = Boolean(linkedExe?.exePath) || isSteamInstalled;

  return (
    <div className="min-h-screen bg-surface-canvas overflow-x-hidden w-full relative">
      <Navbar />

      {/* ── HERO ─────────────────────────────────────────────────────────── */}
      <div className="relative overflow-hidden">
        {banner && (
          <div
            className="absolute inset-0 bg-cover bg-center scale-105"
            style={{
              backgroundImage: `
        linear-gradient(
  to bottom,
  rgba(12, 13, 16, 0.6) 0%,
  rgba(12, 13, 16, 0.75) 50%,
  rgba(12, 13, 16, 0.92) 70%,
  var(--bg-canvas) 85%
),
        url(${banner})
      `,
            }}
          />
        )}
        {!banner && <div className="absolute inset-0 bg-surface-card" />}

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-12 w-full min-w-0">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className={`inline-flex items-center gap-2 text-ink-secondary hover:text-ink-primary transition-colors mb-8 text-xs font-black uppercase tracking-widest rounded-lg px-2 py-1 cursor-pointer ${focusClasses}`}
          >
            <ArrowLeft size={15} />
            Back
          </button>

          <div className="flex flex-col md:flex-row gap-8 items-start w-full min-w-0">
            {/* Cover with Share Button */}
            <div className="shrink-0 space-y-3">
              <div className="relative group">
                <img
                  src={cover}
                  alt={game.name}
                  className="w-44 h-64 object-cover rounded-2xl shadow-2xl shadow-black/70 ring-1 ring-line-subtle group-hover:ring-line-strong transition-all duration-300"
                  onError={(e) => { e.target.src = 'https://via.placeholder.com/264x374?text=No+Cover'; }}
                />
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
              </div>

              <button
                type="button"
                onClick={handleShare}
                className={`w-44 py-2.5 flex items-center justify-center gap-2 bg-surface-card hover:bg-surface-hover text-ink-secondary hover:text-ink-primary rounded-xl transition-all duration-200 hover:-translate-y-0.5 group shadow-md shadow-black/30 cursor-pointer ${focusClasses}`}
              >
                <Share2 size={15} className="group-hover:scale-110 transition-transform" />
                <span className="text-xs font-black uppercase tracking-wider">Share Game</span>
              </button>
            </div>

            {/* Title & meta */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center flex-wrap gap-3 mb-3">
                <h1 className="text-4xl md:text-5xl font-black tracking-tight text-ink-primary leading-tight break-words max-w-full min-w-0">
                  {game.name}
                </h1>
                {(categoryName && (categoryName !== 'Main Game' || parentGame)) && (
                  parentGame ? (
                    <Link
                      to={`/game/${parentGame.slug || parentGame.id}`}
                      className={`px-3 py-1 bg-surface-card text-ink-secondary hover:text-ink-primary hover:bg-surface-hover transition-colors text-xs font-black uppercase tracking-wider rounded-full shadow-sm self-center mt-1 ${focusClasses}`}
                      title={categoryName === 'Main Game'
                        ? `This is a version of ${parentGame.name}`
                        : `A ${categoryName.toLowerCase()} of ${parentGame.name} (${parentGame.first_release_date ? new Date(parentGame.first_release_date * 1000).getFullYear() : 'Unknown'})`
                      }
                    >
                      {categoryName === 'Main Game' ? 'Edition' : categoryName}
                    </Link>
                  ) : (
                    <span className="px-3 py-1 bg-surface-card text-ink-secondary text-xs font-black uppercase tracking-wider rounded-full shadow-sm self-center mt-1">
                      {categoryName}
                    </span>
                  )
                )}
              </div>

              {/* Genre pills + Upcoming badge */}
              <div className="flex flex-wrap gap-2 mb-4">
                {isUnreleased && (
                  <button
                    type="button"
                    onClick={() => navigate('/explore?anticipated=true')}
                    className={`px-3 py-1 bg-selection text-selection-ink text-xs font-black uppercase tracking-wider rounded-full flex items-center gap-1 hover:opacity-90 transition-opacity shadow-sm cursor-pointer ${focusClasses}`}
                  >
                    <Clock size={11} />
                    Upcoming
                  </button>
                )}
                {game.genres?.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => navigate(`/explore?genres=${g.id}`)}
                    className={`px-3 py-1 bg-surface-card hover:bg-surface-hover text-ink-secondary hover:text-ink-primary text-xs font-bold rounded-full shadow-sm transition-colors cursor-pointer ${focusClasses}`}
                  >
                    {g.name}
                  </button>
                ))}
              </div>

              {/* Compact meta line: dev · publisher · date */}
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold text-ink-secondary mb-4">
                {developer && (
                  <>
                    <span className="flex items-center gap-1.5">
                      <Building2 size={13} className="text-ink-muted" />
                      {developer}
                    </span>
                    <span className="text-ink-muted">·</span>
                  </>
                )}
                {publisher && publisher !== developer && (
                  <>
                    <span>{publisher}</span>
                    <span className="text-ink-muted">·</span>
                  </>
                )}
                {game.first_release_date && (
                  <span className="flex items-center gap-1.5">
                    <Calendar size={13} className="text-ink-muted" />
                    {formatReleaseDate(game.first_release_date)}
                  </span>
                )}
              </div>

              {/* Platforms */}
              {game.platforms?.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {game.platforms.slice(0, 8).map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => navigate(`/explore?platforms=${p.id}`)}
                      className={`px-2.5 py-1 bg-surface-deep/90 hover:bg-surface-hover text-ink-secondary hover:text-ink-primary transition-colors text-xs font-semibold rounded-lg cursor-pointer ${focusClasses}`}
                      title={`Explore games on ${p.name}`}
                    >
                      {p.name}
                    </button>
                  ))}
                  {game.platforms.length > 8 && (
                    <span className="text-xs font-semibold text-ink-muted self-center">+{game.platforms.length - 8} more</span>
                  )}
                </div>
              )}

              {/* Description */}
              {summary && (
                <InlineSummary summary={summary} />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── MAIN CONTENT ────────────────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* ── LEFT COLUMN ───────────────────────────────────────────── */}
          <div className="lg:col-span-2 space-y-6">

            {/* Tab Navigation */}
            <div className="border-b border-line-subtle overflow-x-auto lg:overflow-x-visible custom-scrollbar mb-6">
              <nav className="-mb-px flex space-x-6 sm:space-x-8 px-1">
                {TABS.map((tab) => {
                  const isActive = activeTab === tab.id;
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`
                        flex items-center whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors cursor-pointer ${focusClasses}
                        ${isActive
                          ? 'border-selection text-selection'
                          : 'border-transparent text-ink-secondary hover:text-ink-primary hover:border-line-strong'
                        }
                      `}
                    >
                      <Icon className="mr-2" size={18} />
                      {tab.label}
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Tab Content */}
            <div className="min-h-[400px]">
              {activeTab === 'stats' && (
                <div className="animate-in fade-in duration-300">
                  <GameStatsPanel
                    stats={gameStats}
                    game={game}
                    igdbScore={igdbScore}
                    myReview={myReview}
                    onAddCollection={handleAddToCollectionClick}
                    onStatsUpdate={fetchStats}
                    onWriteReview={handleWriteReviewClick}
                  />
                </div>
              )}

              {activeTab === 'achievements' && (
                <SteamAchievementsTab gameId={game.id} />
              )}

              {activeTab === 'gallery' && (
                <div className="animate-in fade-in duration-300">
                  {screenshots.length > 0 ? (
                    <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {screenshots.map((s, index) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => setLightboxState({ isOpen: true, index })}
                          className={`aspect-video overflow-hidden rounded-2xl bg-surface-card shadow-md shadow-black/30 hover:-translate-y-1 transition-all duration-200 block w-full cursor-pointer ${focusClasses}`}
                        >
                          <img
                            src={formatIGDBImage(s.url, 't_screenshot_med')}
                            alt="Screenshot"
                            className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                            onError={(e) => { e.target.style.display = 'none'; }}
                          />
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="bg-surface-card rounded-2xl p-6 shadow-md shadow-black/30">
                      <div className="flex flex-col items-center justify-center py-12 px-4 border-2 border-dashed border-line-subtle rounded-xl text-center">
                        <ImageIcon size={36} className="text-ink-muted/40 mb-3" />
                        <p className="text-ink-muted text-xs font-black italic uppercase tracking-widest">
                          No screenshots available
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'details' && (
                <div className="animate-in fade-in duration-300 space-y-6">
                  {/* ── Game Info Card ── */}
                  <div className="bg-surface-card shadow-md shadow-black/30 rounded-2xl p-6">
                    <div className="flex items-center gap-3 mb-5">
                      <div className="p-2 bg-selection/15 rounded-xl">
                        <Info size={18} className="text-selection" />
                      </div>
                      <h3 className="text-base font-bold text-ink-primary">Game Details</h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Left Column */}
                      <div className="space-y-5">
                        {game.game_modes?.length > 0 && (
                          <div className="flex flex-col gap-2">
                            <span className="text-[11px] text-ink-muted font-black uppercase tracking-widest">Game Modes</span>
                            <div className="flex flex-wrap gap-2">
                              {game.game_modes.map((m) => (
                                <span key={m.id} className="px-3 py-1.5 bg-surface-deep text-ink-primary text-xs font-bold rounded-xl">
                                  {m.name}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {game.player_perspectives?.length > 0 && (
                          <div className="flex flex-col gap-2">
                            <span className="text-[11px] text-ink-muted font-black uppercase tracking-widest">Player Perspectives</span>
                            <div className="flex flex-wrap gap-2">
                              {game.player_perspectives.map((p) => (
                                <span key={p.id} className="px-3 py-1.5 bg-surface-deep text-ink-primary text-xs font-bold rounded-xl">
                                  {p.name}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {game.age_ratings?.length > 0 && (() => {
                          const ORG_ORDER = ['ESRB', 'PEGI', 'CERO', 'USK', 'GRAC', 'CLASS_IND', 'ACB'];
                          const sortedRatings = [...game.age_ratings].sort((a, b) => {
                            const orgA = getAgeRatingImage(a).org;
                            const orgB = getAgeRatingImage(b).org;
                            const indexA = ORG_ORDER.indexOf(orgA);
                            const indexB = ORG_ORDER.indexOf(orgB);
                            return (indexA === -1 ? 999 : indexA) - (indexB === -1 ? 999 : indexB);
                          });

                          return (
                            <div className="flex flex-col gap-2">
                              <span className="text-[11px] text-ink-muted font-black uppercase tracking-widest">Age Ratings</span>
                              <div className="flex flex-wrap gap-3">
                                {sortedRatings.map((ar) => {
                                  const { src, alt, org, label } = getAgeRatingImage(ar);
                                  return (
                                    <div key={ar.id} className="flex flex-col items-center justify-between bg-surface-deep rounded-xl p-2.5 min-w-[64px] transition-all duration-200 hover:-translate-y-1 hover:bg-surface-hover">
                                      <span className="text-[10px] text-ink-secondary font-black uppercase tracking-widest mb-2 text-center">{org}</span>
                                      {src ? (
                                        <img
                                          src={src}
                                          alt={alt}
                                          title={alt}
                                          className="h-11 w-auto object-contain drop-shadow-md pb-0.5"
                                        />
                                      ) : (
                                        <span className="text-sm font-black text-ink-primary pb-1" title={alt}>
                                          {label}
                                        </span>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })()}
                      </div>

                      {/* Right Column */}
                      <div className="space-y-5">
                        {game.websites?.length > 0 && (
                          <div className="flex flex-col gap-2">
                            <span className="text-[11px] text-ink-muted font-black uppercase tracking-widest">External Links</span>
                            <div className="flex flex-wrap gap-3">
                              {game.websites.map((w) => {
                                const { Icon, label, color } = getWebsiteInfo(w);
                                return (
                                  <a
                                    key={w.id}
                                    href={w.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    title={label}
                                    aria-label={label}
                                    className={`flex items-center justify-center p-2.5 rounded-xl bg-surface-deep hover:bg-surface-hover hover:-translate-y-1 transition-all duration-200 cursor-pointer ${focusClasses} ${color}`}
                                  >
                                    <Icon size={20} />
                                  </a>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {!game.game_modes?.length && !game.player_perspectives?.length && !game.age_ratings?.length && !game.websites?.length && (
                          <p className="text-xs font-black italic uppercase tracking-widest text-ink-muted">More detailed information coming soon</p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* ── Language Support Card ── */}
                  {game.language_supports?.length > 0 && (() => {
                    const langMap = {};
                    game.language_supports.forEach((ls) => {
                      const lang = ls.language?.name;
                      const type = ls.language_support_type?.name;
                      if (!lang || !type) return;
                      if (!langMap[lang]) langMap[lang] = {};
                      langMap[lang][type] = true;
                    });
                    const languages = Object.keys(langMap).sort();
                    const allTypes = [...new Set(game.language_supports.map(ls => ls.language_support_type?.name).filter(Boolean))].sort();
                    if (languages.length === 0) return null;
                    return (
                      <div className="bg-surface-card shadow-md shadow-black/30 rounded-2xl p-6">
                        <div className="flex items-center gap-3 mb-5">
                          <div className="p-2 bg-selection/15 rounded-xl">
                            <Globe size={18} className="text-selection" />
                          </div>
                          <h3 className="text-base font-bold text-ink-primary">Language Support</h3>
                        </div>
                        <div className="overflow-x-auto">
                          <table className="w-full text-sm">
                            <thead>
                              <tr className="border-b border-line-subtle">
                                <th className="text-left text-[11px] text-ink-muted font-black uppercase tracking-widest py-3 pr-4">Language</th>
                                {allTypes.map((t) => (
                                  <th key={t} className="text-center text-[11px] text-ink-muted font-black uppercase tracking-widest py-3 px-4">{t}</th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {languages.map((lang) => (
                                <tr key={lang} className="border-b border-line-subtle/60 hover:bg-surface-hover/40 transition-colors">
                                  <td className="py-2.5 pr-4 text-ink-secondary font-semibold">{lang}</td>
                                  {allTypes.map((t) => (
                                    <td key={t} className="text-center py-2.5 px-4">
                                      {langMap[lang][t]
                                        ? <Check size={16} className="inline text-status-success" />
                                        : <span className="text-ink-muted">—</span>
                                      }
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              )}

              {activeTab === 'similar' && (
                <div className="animate-in fade-in duration-300">
                  {loadingSimilar ? (
                    <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-4">
                      {Array.from({ length: 10 }).map((_, idx) => (
                        <div key={`sim-skel-${idx}`} className="animate-pulse">
                          <div className="aspect-[3/4] rounded-2xl bg-surface-card shadow-md shadow-black/30" />
                          <div className="h-3 bg-surface-card rounded mt-2 w-3/4" />
                        </div>
                      ))}
                    </div>
                  ) : smartSimilarGames.length > 0 ? (
                    <>
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                        <span className="text-xs font-semibold text-ink-secondary">
                          {isAuthenticated
                            ? 'Ranked by your library tastes & game similarity (excluding owned games)'
                            : 'Ranked by gameplay, themes & community similarity'}
                        </span>
                        {isAuthenticated && (
                          <Link
                            to={`/recommendations?mode=because_you_played&seedGameId=${game.id}`}
                            className={`text-xs text-action hover:text-action-hover font-black uppercase tracking-wider rounded-sm transition-colors ${focusClasses}`}
                          >
                            Filter similar games →
                          </Link>
                        )}
                      </div>

                      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-4">
                        {smartSimilarGames.map((sg) => (
                          <Link
                            key={sg.id}
                            to={`/game/${sg.slug || sg.id}`}
                            className={`cursor-pointer group rounded-2xl hover:-translate-y-1 transition-all duration-200 ${focusClasses}`}
                          >
                            <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-surface-card shadow-md shadow-black/30">
                              <img
                                src={getGameCover(sg)}
                                alt={sg.name}
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                loading="lazy"
                                onError={(e) => { e.target.src = 'https://via.placeholder.com/264x374?text=No+Cover'; }}
                              />
                              {isAuthenticated && sg.match_percent && (
                                <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-full bg-surface-deep/95 text-selection text-[10px] font-black shadow-md">
                                  {sg.match_percent}%
                                </span>
                              )}
                            </div>
                            <p className="mt-2 text-xs font-bold text-ink-primary group-hover:text-action truncate transition-colors" title={sg.name}>
                              {sg.name}
                            </p>
                            {sg.reasons?.[0] && (
                              <p className="text-[10px] font-semibold text-ink-muted truncate" title={sg.reasons[0]}>
                                {sg.reasons[0]}
                              </p>
                            )}
                          </Link>
                        ))}
                      </div>
                    </>
                  ) : (
                    <div className="bg-surface-card rounded-2xl p-6 shadow-md shadow-black/30">
                      <div className="flex flex-col items-center justify-center py-12 px-4 border-2 border-dashed border-line-subtle rounded-xl text-center">
                        <Layers size={36} className="text-ink-muted/40 mb-3" />
                        <p className="text-ink-muted text-xs font-black italic uppercase tracking-widest">
                          No similar games found
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* ── RIGHT SIDEBAR ─────────────────────────────────────────── */}
          <div className="space-y-5 lg:mt-[86px]">

            {/* My Library & Launch — Sidebar Module */}
            <div className="bg-surface-card rounded-2xl p-6 shadow-md shadow-black/30">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <h4 className="text-xs font-black uppercase tracking-widest text-ink-muted">
                    {userGame ? 'My Library' : 'Add to Library'}
                  </h4>
                  {userGame?.source === 'steam' && (
                    <span
                      title="Imported from your Steam library"
                      className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#00adee]/15 text-[10px] font-black uppercase tracking-wider text-[#00adee]"
                    >
                      <SteamIcon className="w-2.5 h-2.5 fill-[#00adee]" />
                      Steam
                    </span>
                  )}
                </div>

                {isAuthenticated && userGame && inDesktopApp && !isUnreleased && (
                  <button
                    type="button"
                    onClick={() => setIsSettingsModalOpen(true)}
                    title="Executable & game settings"
                    aria-label="Game settings"
                    className={`p-2 rounded-xl bg-surface-deep hover:bg-surface-hover text-ink-secondary hover:text-ink-primary transition-colors cursor-pointer ${focusClasses}`}
                  >
                    <Settings size={14} />
                  </button>
                )}
              </div>

              {isAuthenticated ? (
                <div className={saving ? 'opacity-60 pointer-events-none' : ''}>
                  {/* Desktop Launch / Executable CTA (cuando ya está en biblioteca) */}
                  {userGame && inDesktopApp && !isUnreleased && (
                    <div className="mb-4">
                      {canLaunchDirectly ? (
                        <div className="space-y-2">
                          <button
                            type="button"
                            onClick={handleLaunchGame}
                            className={`w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-action hover:bg-action-hover active:bg-action-active text-action-ink text-xs font-black uppercase tracking-wider transition-all duration-200 hover:-translate-y-0.5 shadow-md shadow-black/30 cursor-pointer ${focusClasses}`}
                          >
                            <Play size={14} className="fill-current" />
                            {linkedExe?.exePath ? 'Play Local Game' : 'Play on Steam'}
                          </button>
                          {linkedExe?.fileName && (
                            <button
                              type="button"
                              onClick={() => setIsSettingsModalOpen(true)}
                              className="w-full flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-xl bg-surface-deep hover:bg-surface-hover text-[11px] font-semibold text-ink-secondary hover:text-ink-primary transition-colors cursor-pointer"
                            >
                              <CheckCircle2 size={12} className="text-status-success shrink-0" />
                              <span className="truncate font-mono">{linkedExe.fileName}</span>
                            </button>
                          )}
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setIsSettingsModalOpen(true)}
                          className={`w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-surface-deep hover:bg-surface-hover text-ink-primary border-2 border-dashed border-line-subtle text-xs font-black uppercase tracking-wider transition-colors cursor-pointer ${focusClasses}`}
                        >
                          <FolderSearch size={14} className="text-selection" />
                          Link local .exe to play
                        </button>
                      )}
                    </div>
                  )}

                  {isUnreleased ? (
                    <div className="space-y-3">
                      <p className="text-xs text-ink-secondary text-center">
                        Not released yet — add it to your wishlist.
                      </p>
                      <button
                        type="button"
                        onClick={() => handleStatusSelect(userGame?.status === 'wishlist' ? null : 'wishlist')}
                        className={`w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider text-white transition-all duration-200 cursor-pointer ${focusClasses} ${userGame?.status === 'wishlist'
                          ? 'bg-cyan-600 ring-2 ring-cyan-400 shadow-md shadow-black/30'
                          : 'bg-surface-deep hover:bg-cyan-600'
                          }`}
                      >
                        <ShoppingCart size={13} />
                        {userGame?.status === 'wishlist' ? 'In Wishlist' : 'Add to Wishlist'}
                      </button>
                      {userGame?.status === 'wishlist' && (
                        <button
                          type="button"
                          onClick={() => handleStatusSelect(null)}
                          className={`w-full text-[11px] font-black uppercase tracking-wider text-ink-muted hover:text-rose-400 transition-colors text-center rounded-sm cursor-pointer ${focusClasses}`}
                        >
                          Remove from my list
                        </button>
                      )}
                    </div>
                  ) : !userGame ? (
                    /* Estado cuando NO está en la biblioteca */
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <button
                          type="button"
                          onClick={() => handleStatusSelect('backlog')}
                          className={`w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-action hover:bg-action-hover active:bg-action-active text-action-ink text-xs font-black uppercase tracking-wider transition-all duration-200 hover:-translate-y-0.5 shadow-md shadow-black/30 cursor-pointer ${focusClasses}`}
                        >
                          <Plus size={15} />
                          Add to Library
                        </button>

                        {inDesktopApp && (
                          <button
                            type="button"
                            onClick={() => handleStatusSelect('backlog', { openSettingsAfter: true })}
                            className={`w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-surface-deep hover:bg-surface-hover text-ink-primary text-xs font-black uppercase tracking-wider transition-colors cursor-pointer ${focusClasses}`}
                          >
                            <FolderSearch size={14} className="text-selection" />
                            Add & Link local .exe
                          </button>
                        )}
                      </div>

                      <div className="bg-surface-deep rounded-xl p-3">
                        <p className="text-[10px] uppercase tracking-widest text-ink-muted font-black mb-2 text-center">
                          Or add directly as
                        </p>
                        <div className="grid grid-cols-3 gap-1.5">
                          {STATUSES.map(({ id: sid, label, Icon, color }) => (
                            <button
                              key={sid}
                              type="button"
                              onClick={() => handleStatusSelect(sid)}
                              className={`flex flex-col items-center gap-1 px-1 py-2 rounded-xl text-[11px] font-bold text-white transition-all opacity-80 hover:opacity-100 cursor-pointer ${focusClasses} ${color}`}
                            >
                              <Icon size={13} />
                              {label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    /* Estado cuando YA está en la biblioteca */
                    <div className="space-y-4">
                      <div>
                        <p className="text-[10px] uppercase tracking-widest text-ink-muted font-black mb-2">
                          Status
                        </p>
                        <div className="grid grid-cols-3 gap-1.5">
                          {STATUSES.map(({ id: sid, label, Icon, color, activeRing }) => {
                            const isActive = userGame?.status === sid;
                            return (
                              <button
                                key={sid}
                                type="button"
                                onClick={() => handleStatusSelect(isActive ? null : sid)}
                                className={`flex flex-col items-center gap-1 px-1 py-2.5 rounded-xl text-[11px] font-bold text-white transition-all cursor-pointer ${focusClasses} ${color} ${isActive ? `ring-2 ${activeRing} scale-[1.03] shadow-md shadow-black/30` : 'opacity-65 hover:opacity-100'}`}
                              >
                                <Icon size={14} />
                                {label}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Rating */}
                      <div className="bg-surface-deep rounded-xl p-3.5">
                        <div className="flex items-center justify-between mb-2">
                          <p className="text-[10px] uppercase tracking-widest text-ink-muted font-black">My Rating</p>
                          {userGame.rating > 0 && (
                            <span className="text-[11px] font-black text-amber-400 bg-surface-card px-2 py-0.5 rounded-full">
                              {Number(userGame.rating).toFixed(1)} / 5
                            </span>
                          )}
                        </div>
                        <StarRating
                          rating={userGame.rating || 0}
                          onRate={handleRatingChange}
                          interactive={true}
                          size={28}
                          gap={4}
                        />
                      </div>

                      {/* Remove */}
                      <button
                        type="button"
                        onClick={() => handleStatusSelect(null)}
                        className={`w-full py-1.5 text-[11px] font-black uppercase tracking-wider text-ink-muted hover:text-rose-400 transition-colors text-center rounded-lg cursor-pointer ${focusClasses}`}
                      >
                        Remove from library
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="bg-surface-deep rounded-xl p-4 text-center">
                  <p className="text-ink-secondary text-xs font-semibold mb-3">Sign in to track this game</p>
                  <button
                    type="button"
                    onClick={() => navigate('/login')}
                    className={`w-full bg-action hover:bg-action-hover active:bg-action-active text-action-ink py-2.5 rounded-xl font-black uppercase tracking-wider text-xs transition-all duration-200 hover:-translate-y-0.5 cursor-pointer ${focusClasses}`}
                  >
                    Sign In
                  </button>
                </div>
              )}
            </div>

            {/* ── STEAM STORE ── */}
            <SteamStoreCard game={game} userGame={userGame} />

            {/* ── HOW LONG TO BEAT (IGDB) ── */}
            {(() => {
              const ttb = game?.time_to_beat;
              if (!ttb || (!ttb.normally && !ttb.hastily && !ttb.completely)) return null;
              const fmt = (secs) => {
                if (!secs) return null;
                const h = secs / 3600;
                return h % 1 === 0 ? `${h}` : `${h.toFixed(1)}`;
              };
              const rows = [
                { label: 'Speedrun', val: fmt(ttb.hastily), Icon: Gem, color: 'text-purple-400', bg: 'bg-purple-500/15' },
                { label: 'Main Story', val: fmt(ttb.normally), Icon: Swords, color: 'text-cyan-400', bg: 'bg-cyan-500/15' },
                { label: 'Completionist', val: fmt(ttb.completely), Icon: Crown, color: 'text-amber-400', bg: 'bg-amber-500/15' },
              ].filter(r => r.val);
              if (!rows.length) return null;
              return (
                <div className="bg-surface-card shadow-md shadow-black/30 rounded-2xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-xs font-black uppercase tracking-widest text-ink-muted">How Long to Beat</h4>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-ink-muted bg-surface-deep px-2.5 py-0.5 rounded-full">
                      IGDB
                    </span>
                  </div>
                  <div className={`grid gap-2.5 ${rows.length === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}>
                    {rows.map(({ label, val, Icon, color, bg }) => (
                      <div key={label} className="bg-surface-deep rounded-xl p-3 flex flex-col items-center gap-2">
                        <div className={`p-2 rounded-full ${bg}`}>
                          <Icon size={18} className={color} />
                        </div>
                        <div className="flex items-baseline gap-0.5">
                          <span className="text-xl font-black text-ink-primary leading-none">{val}</span>
                          <span className="text-xs font-bold text-ink-secondary">h</span>
                        </div>
                        <span className="text-[10px] text-ink-muted font-black uppercase tracking-wider text-center leading-tight">
                          {label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}

          </div>
        </div>

        {/* ── REVIEWS SECTION ─────────────────────────────────────────────── */}
        <div className="mt-12 space-y-6">
          <div className="flex items-center gap-3.5">
            <div className="p-2.5 bg-selection/15 rounded-xl shrink-0">
              <MessageSquare size={22} className="text-selection" />
            </div>
            <div>
              <h2 className="text-3xl font-black text-ink-primary tracking-tight">Community Reviews</h2>
              <p className="text-sm text-ink-secondary mt-0.5">Player feedback & ratings</p>
            </div>
          </div>

          <ReviewsPanel
            game={game}
            onReviewUpdated={handleReviewUpdated}
            myReview={myReview}
            onRequestEditReview={handleWriteReviewClick}
          />
        </div>
      </div>

      {isCollectionModalOpen && (
        <AddToCollectionModal
          isOpen={isCollectionModalOpen}
          onClose={() => setIsCollectionModalOpen(false)}
          game={game}
        />
      )}

      {isReviewModalOpen && (
        <ReviewModal
          isOpen={isReviewModalOpen}
          onClose={() => setIsReviewModalOpen(false)}
          game={game}
          existingReview={myReview || (userGame ? { status: userGame.status, rating: userGame.rating } : null)}
          onSaveSuccess={handleReviewUpdated}
        />
      )}

      {inDesktopApp && !isUnreleased && (
        <GameSettingsModal
          isOpen={isSettingsModalOpen}
          onClose={() => setIsSettingsModalOpen(false)}
          gameItem={settingsModalItem}
          onUpdated={() => {
            refreshLocalInstallState();
            fetchUserGame();
            window.dispatchEvent(new Event('stackd:library-updated'));
          }}
        />
      )}

      <ScreenshotLightbox
        screenshots={screenshots}
        initialIndex={lightboxState.index}
        isOpen={lightboxState.isOpen}
        onClose={() => setLightboxState(prev => ({ ...prev, isOpen: false }))}
      />

      <Footer />
    </div>
  );
};

export default GameDetails;

// ─── Inline description in the Hero — no card, raw text ────────────────────
const focusClasses = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus';

const InlineSummary = ({ summary }) => {
  const [expanded, setExpanded] = useState(false);
  const isLong = summary.length > 300;
  const display = expanded || !isLong ? summary : `${summary.slice(0, 300)}…`;
  return (
    <div className="mt-5">
      <p className="text-ink-secondary leading-relaxed text-sm whitespace-pre-line">{display}</p>
      {isLong && (
        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          className={`mt-2 text-action hover:text-action-hover hover:underline text-xs font-medium rounded-sm transition-colors cursor-pointer ${focusClasses}`}
        >
          {expanded ? 'Show less' : 'Read more'}
        </button>
      )}
    </div>
  );
};

// ─── Community Stats Panel ──────────────────────────────────────────────────
const GameStatsPanel = ({ stats, game, igdbScore, myReview, onAddCollection, onStatsUpdate, onWriteReview }) => {
  const { isAuthenticated } = useAuth();
  const { liked, toggleLike, toggling } = useGameLikes(game?.id);
  const navigate = useNavigate();

  const handleLikeClick = useCallback(async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error('Log in to like games');
      return;
    }
    await toggleLike(game.name, game.cover?.image_id);
    if (onStatsUpdate) onStatsUpdate();
  }, [isAuthenticated, toggleLike, game, onStatsUpdate]);

  if (stats === null) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-5 animate-pulse">
        <div className="bg-surface-card rounded-2xl h-56 shadow-md shadow-black/30" />
        <div className="bg-surface-card rounded-2xl h-56 shadow-md shadow-black/30" />
        <div className="bg-surface-card rounded-2xl h-56 shadow-md shadow-black/30" />
      </div>
    );
  }

  const ratingBuckets = stats?.ratingDistribution || Array.from({ length: 10 }).fill(0);
  const maxBucket = ratingBuckets.length > 0 ? Math.max(...ratingBuckets, 1) : 1;

  const statCardClasses = `bg-surface-card rounded-2xl p-5 flex flex-col items-center justify-center cursor-pointer shadow-md shadow-black/30 hover:-translate-y-1 hover:bg-surface-hover transition-all duration-200 group ${focusClasses}`;
  const secondaryActionBtnClasses = `w-[88%] flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-200 bg-surface-deep hover:bg-surface-elevated text-ink-secondary hover:text-ink-primary cursor-pointer ${focusClasses}`;

  return (
    <div className="space-y-6">
      {/* ── ROW 1: MINI STAT CARDS (Engagement) ── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 lg:gap-5">
        {/* Likes Panel */}
        <div
          role="button"
          tabIndex={0}
          onClick={() => navigate(`/game/${game.slug}/likes`)}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); navigate(`/game/${game.slug}/likes`); } }}
          className={statCardClasses}
        >
          <span className="text-4xl font-black text-ink-primary">{formatNumber(stats.likes || 0)}</span>
          <span className="text-ink-secondary text-xs font-black uppercase tracking-widest mt-1.5 group-hover:text-action transition-colors">Likes</span>

          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); handleLikeClick(e); }}
            disabled={toggling}
            className={`mt-4 w-[88%] flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${focusClasses} ${liked
              ? 'bg-rose-500/15 text-rose-400 ring-1 ring-rose-500/40'
              : 'bg-surface-deep hover:bg-surface-elevated text-ink-secondary hover:text-ink-primary'
              }`}
          >
            <Heart size={14} className={liked ? 'fill-current' : ''} />
            {liked ? 'Liked' : 'Like'}
          </button>
        </div>

        {/* Collections Panel */}
        <div
          role="button"
          tabIndex={0}
          onClick={() => navigate(`/game/${game.slug}/collections`)}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); navigate(`/game/${game.slug}/collections`); } }}
          className={`${statCardClasses} relative`}
        >
          <span className="text-4xl font-black text-ink-primary">{formatNumber(stats.collectionsCount || 0)}</span>
          <span className="text-ink-secondary text-xs font-black uppercase tracking-widest mt-1.5 group-hover:text-action transition-colors">In Collections</span>

          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); onAddCollection(e); }}
            className={`${secondaryActionBtnClasses} mt-4`}
          >
            <FolderPlus size={14} />
            Add to Collection
          </button>
        </div>

        {/* Reviews Panel */}
        <div
          role="button"
          tabIndex={0}
          onClick={() => navigate(`/game/${game.slug}/reviews`)}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); navigate(`/game/${game.slug}/reviews`); } }}
          className={statCardClasses}
        >
          <span className="text-4xl font-black text-ink-primary">{formatNumber(stats.reviewsCount || 0)}</span>
          <span className="text-ink-secondary text-xs font-black uppercase tracking-widest mt-1.5 group-hover:text-action transition-colors">Reviews</span>

          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); onWriteReview(); }}
            className={`mt-4 ${secondaryActionBtnClasses}`}
          >
            {myReview ? (
              <>
                <Pencil size={14} />
                Edit Review
              </>
            ) : (
              <>
                <Plus size={14} />
                Write Review
              </>
            )}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-5">
        {/* ── COMMUNITY RATING ── */}
        <div className="bg-surface-card rounded-2xl p-6 shadow-md shadow-black/30">
          <div className="flex justify-between items-center mb-5">
            <h4 className="text-base font-bold text-ink-primary">Community Rating</h4>
            {igdbScore && (
              <div className="text-xs font-bold bg-surface-deep px-2.5 py-1 rounded-full">
                <span className="text-amber-400">{igdbScore}</span>
                <a
                  href={game.url || `https://www.igdb.com/games/${game.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`text-ink-secondary ml-1 hover:text-ink-primary hover:underline rounded-sm transition-colors cursor-pointer relative z-10 ${focusClasses}`}
                >
                  on IGDB
                </a>
              </div>
            )}
          </div>

          {stats.ratingsCount > 0 ? (
            <div className="flex gap-4 sm:gap-6 items-center">
              <div className="flex flex-col items-center shrink-0">
                <span className="text-5xl font-black text-ink-primary leading-none">{stats.avgRating?.toFixed(1) || '0.0'}</span>
                <span className="text-amber-400 text-xl tracking-widest my-2">{renderStars(stats.avgRating || 0)}</span>
                <span className="text-xs text-ink-secondary font-semibold">{stats.ratingsCount.toLocaleString()} votes</span>
              </div>

              <div className="flex-1 grid grid-cols-10 gap-1 sm:gap-1.5 h-32 pt-2 items-end min-w-0">
                {[...ratingBuckets].map((val, i) => {
                  const ratingValue = (i + 1) * 0.5;
                  const percentage = stats.ratingsCount > 0 ? ((val / stats.ratingsCount) * 100).toFixed(1) : 0;
                  const isMin = i === 0;
                  const isMax = i === ratingBuckets.length - 1;

                  return (
                    <div
                      key={i}
                      className="flex flex-col items-center gap-2 group h-full cursor-pointer relative"
                    >
                      <div className="flex-1 w-full bg-surface-deep rounded-t-sm flex items-end relative">
                        <div
                          className="w-full bg-amber-400 rounded-t-sm transition-all duration-500 group-hover:bg-amber-300 group-hover:scale-x-110"
                          style={{ height: `${(val / maxBucket) * 100}%` }}
                        />
                        <div className="absolute -top-9 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-all duration-200 pointer-events-none z-20 translate-y-1 group-hover:translate-y-0 flex flex-col items-center">
                          <div className="bg-surface-elevated border border-line shadow-2xl shadow-black/70 px-2.5 py-1 rounded-md whitespace-nowrap relative z-10">
                            <span className="text-[11px] font-semibold text-ink-primary tracking-wide">
                              {ratingValue.toFixed(1)} <span className="text-ink-muted mx-1">|</span> {val} {val === 1 ? 'vote' : 'votes'} <span className="text-amber-400 ml-0.5">({percentage}%)</span>
                            </span>
                          </div>
                          <div className="w-2.5 h-2.5 bg-surface-elevated border-r border-b border-line rotate-45 -mt-1.5 shadow-lg relative z-0" />
                        </div>
                      </div>
                      <div className="h-4 flex items-center justify-center">
                        <span className="text-[10px] font-bold text-ink-muted transition-colors group-hover:text-ink-secondary">
                          {isMin ? '0.5' : isMax ? '5' : ''}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-36 border-2 border-dashed border-line-subtle rounded-xl">
              <p className="text-ink-muted text-xs font-black italic uppercase tracking-widest">No ratings yet</p>
            </div>
          )}
        </div>

        {/* ── PLAY STATUS ── */}
        <div className="bg-surface-card rounded-2xl p-6 flex flex-col justify-between shadow-md shadow-black/30">
          <h4 className="text-base font-bold text-ink-primary mb-5">Play Status</h4>

          <div className="grid grid-cols-2 gap-3 mb-4">
            <Link
              to={`/game/${game.slug}/completed`}
              className={`bg-surface-deep rounded-xl p-4 flex flex-col hover:-translate-y-1 hover:bg-surface-hover transition-all duration-200 group cursor-pointer ${focusClasses}`}
            >
              <span className="text-3xl font-black text-status-success leading-none">{stats.completed || 0}</span>
              <span className="text-xs font-black text-ink-secondary uppercase tracking-widest mt-1 group-hover:text-status-success transition-colors">Completed</span>
            </Link>
            <Link
              to={`/game/${game.slug}/backlog`}
              className={`bg-surface-deep rounded-xl p-4 flex flex-col hover:-translate-y-1 hover:bg-surface-hover transition-all duration-200 group cursor-pointer ${focusClasses}`}
            >
              <span className="text-3xl font-black text-purple-400 leading-none">{stats.backlog || 0}</span>
              <span className="text-xs font-black text-ink-secondary uppercase tracking-widest mt-1 group-hover:text-purple-400 transition-colors">Backlog</span>
            </Link>
          </div>

          <div className="flex flex-wrap justify-between items-center bg-surface-deep rounded-xl px-4 py-3 gap-2">
            <Link
              to={`/game/${game.slug}/playing`}
              className={`flex items-center gap-1.5 text-sm font-semibold text-ink-secondary group cursor-pointer hover:text-blue-400 rounded-sm transition-colors ${focusClasses}`}
            >
              <span className="w-2 h-2 rounded-full bg-blue-400 shrink-0 group-hover:scale-125 transition-transform" />
              Playing: <span className="text-ink-primary font-black">{stats.playing || 0}</span>
            </Link>
            <Link
              to={`/game/${game.slug}/wishlist`}
              className={`flex items-center gap-1.5 text-sm font-semibold text-ink-secondary group cursor-pointer hover:text-cyan-400 rounded-sm transition-colors ${focusClasses}`}
            >
              <span className="w-2 h-2 rounded-full bg-cyan-400 shrink-0 group-hover:scale-125 transition-transform" />
              Wishlist: <span className="text-ink-primary font-black">{stats.wishlist || 0}</span>
            </Link>
            <Link
              to={`/game/${game.slug}/dropped`}
              className={`flex items-center gap-1.5 text-sm font-semibold text-ink-secondary group cursor-pointer hover:text-rose-400 rounded-sm transition-colors ${focusClasses}`}
            >
              <span className="w-2 h-2 rounded-full bg-rose-400 shrink-0 group-hover:scale-125 transition-transform" />
              Dropped: <span className="text-ink-primary font-black">{stats.dropped || 0}</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};