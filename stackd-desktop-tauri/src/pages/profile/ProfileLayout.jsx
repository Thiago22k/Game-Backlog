import { useEffect, useMemo, useRef, useState } from 'react';
import { Outlet, useNavigate, useParams, useLocation, Link } from 'react-router-dom';
import { Trophy, Star, LayoutDashboard, Gamepad2, PlayingCardsFan, Lock, Camera, Trash2, Pencil, X, Settings as SettingsIcon, Image as ImageIcon, User as UserIcon, Link as LinkIcon, LayoutList, Heart, Flag, UserPlus, UserMinus, Users } from 'lucide-react';
import CustomSelect from '../../components/common/CustomSelect';
import { useAuth } from '../../context/AuthContext';
import { useGames } from '../../hooks/useGames';
import { useCollections } from '../../hooks/useCollections';
import { useFollow } from '../../hooks/useFollow';
import TwitchIcon from '../../assets/twitch-icon.svg?react';
import DiscordIcon from '../../assets/discord-icon.svg?react';
import SteamIcon from '../../assets/steam-icon.svg?react';
import SteamLinkBanner from '../../components/profile/SteamLinkBanner';
import SteamImportModal from '../../components/settings/SteamImportModal';
import useSteamLinkPrompt from '../../hooks/useSteamLinkPrompt';
import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/layout/Footer';
import NotFound from '../NotFound';
import axios from '../../api/axios';
import toast from 'react-hot-toast';
import usePageTitle from '../../hooks/usePageTitle';
import { ASSETS_BASE_URL } from '../../utils/constants';
import { sanitizeSocialHandle } from '../../utils/sanitize';
import ConfirmModal from '../../components/common/ConfirmModal';
import { getAvatarUrl } from '../../utils/avatar';
import SupporterBadge from '../../components/common/SupporterBadge';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

/**
 * Validates an image file for its MIME type and size.
 * @param {File} file - The file to validate.
 * @param {Object} options - Validation options.
 * @param {number} options.maxSizeMB - Maximum allowed size in Megabytes.
 * @param {boolean} options.allowGif - Whether GIF is allowed.
 * @returns {Object} { valid: boolean, error: string | null }
 */
const validateImageFile = (file, { maxSizeMB, allowGif = false }) => {
    const allowed = allowGif ? ALLOWED_IMAGE_TYPES : ALLOWED_IMAGE_TYPES.filter(t => t !== 'image/gif');

    if (!allowed.includes(file.type)) {
        return { valid: false, error: allowGif ? 'Only JPG, PNG, WebP or GIF images are allowed' : 'Only JPG, PNG or WebP images are allowed' };
    }
    if (file.size > maxSizeMB * 1024 * 1024) {
        return { valid: false, error: `File size exceeds the limit (${maxSizeMB}MB)` };
    }
    return { valid: true, error: null };
};

const ProfileLayout = () => {
    const { user, updateUser } = useAuth();
    const navigate = useNavigate();
    const { username } = useParams();
    const location = useLocation();
    const gamesHook = useGames();
    const { games, getUserGames, profileUserId } = gamesHook;
    const { collections, getUserCollections } = useCollections();
    const { followUser, unfollowUser, checkFollowStatus, loading: followLoading } = useFollow();

    const [isFollowing, setIsFollowing] = useState(false);
    const [isCustomizationModalOpen, setIsCustomizationModalOpen] = useState(false);
    const [isReportModalOpen, setIsReportModalOpen] = useState(false);
    const [reportReason, setReportReason] = useState('');
    const [reportDetails, setReportDetails] = useState('');
    const [isSubmittingReport, setIsSubmittingReport] = useState(false);

    // Status for the custom ConfirmModal
    const [confirmModal, setConfirmModal] = useState({
        isOpen: false,
        title: '',
        message: '',
        onConfirm: () => { },
        variant: 'default',
        isLoading: false
    });

    const isOwner = user?.username === username;
    const displayUsername = isOwner ? user?.username : username;

    // Recomendación de vincular Steam (solo perfil propio). Un único estado compartido por el
    // banner y por el estado vacío de la pestaña de juegos.
    const steamPrompt = useSteamLinkPrompt({
        enabled: isOwner,
        onImported: () => getUserGames(username, null, false),
    });
    // En la pestaña de juegos vacía, la invitación ya aparece dentro del estado vacío:
    // se oculta el banner para no mostrar dos avisos iguales.
    const emptyGamesTabShowsPrompt =
        isOwner &&
        location.pathname.startsWith(`/profile/${username}/games`) &&
        (gamesHook.loading || games.length === 0);

    // Bio and social links — from context for owner, from hook for visitors
    const profileBio = isOwner ? user?.bio : gamesHook.profileBio;
    const profileSocialTwitch = isOwner ? user?.social_twitch : gamesHook.profileSocialTwitch;
    const profileSocialDiscord = isOwner ? user?.social_discord : gamesHook.profileSocialDiscord;
    const profileSocialSteam = isOwner ? user?.social_steam : gamesHook.profileSocialSteam;

    usePageTitle(`${displayUsername}'s Profile`);

    useEffect(() => {
        if (username) {
            getUserGames(username);
            getUserCollections(username, false); // Fetch collections silently
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [username]);

    // Verificar si sigue al usuario una vez que tenemos su profileUserId
    useEffect(() => {
        const fetchFollow = async () => {
            if (user && !isOwner && profileUserId) {
                const status = await checkFollowStatus(profileUserId);
                setIsFollowing(status);
            }
        };
        fetchFollow();
    }, [user, isOwner, profileUserId, checkFollowStatus]);

    const handleToggleFollow = async () => {
        if (!user) {
            navigate('/login');
            return;
        }
        if (!profileUserId) return;

        try {
            if (isFollowing) {
                await unfollowUser(profileUserId);
                setIsFollowing(false);
                toast.success(`Unfollowed ${username}`);
            } else {
                await followUser(profileUserId);
                setIsFollowing(true);
                toast.success(`Followed ${username}`);
            }
        } catch (error) {
            // error ya manejado en el hook
        }
    };

    // Lógica para subida de avatar y banner
    const hiddenFileInputRef = useRef(null);
    const hiddenBannerInputRef = useRef(null);

    const handleAvatarClick = () => {
        if (isOwner && hiddenFileInputRef.current) {
            hiddenFileInputRef.current.click();
        }
    };

    const handleBannerClick = () => {
        if (isOwner && hiddenBannerInputRef.current) {
            hiddenBannerInputRef.current.click();
        }
    };

    const handleFileChange = async (event) => {
        const file = event.target.files[0];
        if (!file) return;

        const isGif = file.type === 'image/gif';
        const validation = validateImageFile(file, {
            maxSizeMB: isGif ? 8 : 5,
            allowGif: true
        });

        if (!validation.valid) {
            toast.error(validation.error);
            return;
        }

        const formData = new FormData();
        formData.append('avatar', file);

        try {
            const toastId = toast.loading('Uploading image...');
            const res = await axios.post('/users/avatar', formData);
            toast.dismiss(toastId);
            toast.success('Avatar updated');
            // Actualizar contexto local para reflejar cambio inmediato
            updateUser({ avatar_url: res.data.user.avatar_url });
        } catch (error) {
            toast.dismiss();
            toast.error(error.response?.data?.error || 'Error uploading image');
        }
    };

    const handleDeleteAvatar = async () => {
        setConfirmModal({
            isOpen: true,
            title: 'Remove Avatar',
            message: 'Are you sure you want to remove your custom avatar? This action cannot be undone.',
            variant: 'default',
            onConfirm: async () => {
                setConfirmModal(prev => ({ ...prev, isLoading: true }));
                try {
                    await axios.delete('/users/avatar');
                    toast.success('Avatar removed');
                    updateUser({ avatar_url: null });
                } catch (error) {
                    toast.error(error.response?.data?.error || 'Error removing avatar');
                } finally {
                    setConfirmModal({ isOpen: false, title: '', message: '', onConfirm: () => { }, variant: 'default', isLoading: false });
                }
            }
        });
    };

    const handleBannerFileChange = async (event) => {
        const file = event.target.files[0];
        if (!file) return;

        const validation = validateImageFile(file, {
            maxSizeMB: 10,
            allowGif: false
        });

        if (!validation.valid) {
            toast.error(validation.error);
            return;
        }

        const formData = new FormData();
        formData.append('banner', file);

        try {
            const toastId = toast.loading('Uploading banner...');
            const res = await axios.post('/users/banner', formData);
            toast.dismiss(toastId);
            toast.success('Banner updated');
            // Actualizar contexto local
            updateUser({ banner_url: res.data.user.banner_url });
            // Forzar recarga o actualización de `user` state si es owner
            // El context lo hace automáticamente.
        } catch (error) {
            toast.dismiss();
            toast.error(error.response?.data?.error || 'Error uploading banner');
        }
    };

    const handleDeleteBanner = async () => {
        setConfirmModal({
            isOpen: true,
            title: 'Remove Banner',
            message: 'Are you sure you want to remove your custom banner? This action will reset your profile header to its default appearance.',
            variant: 'default',
            onConfirm: async () => {
                setConfirmModal(prev => ({ ...prev, isLoading: true }));
                try {
                    await axios.delete('/users/banner');
                    toast.success('Banner removed');
                    updateUser({ banner_url: null });
                } catch (error) {
                    toast.error(error.response?.data?.error || 'Error removing banner');
                } finally {
                    setConfirmModal({ isOpen: false, title: '', message: '', onConfirm: () => { }, variant: 'default', isLoading: false });
                }
            }
        });
    };

    const handleShareProfile = () => {
        const profileUrl = window.location.origin + `/profile/${username}`;
        navigator.clipboard.writeText(profileUrl);
        toast.success('Profile link copied to clipboard!');
    };

    const handleReportProfile = () => {
        setIsReportModalOpen(true);
    };

    const handleSubmitReport = async (e) => {
        e.preventDefault();
        if (!reportReason) {
            toast.error('Please select a reason');
            return;
        }

        if (!profileUserId) {
            toast.error('Cannot report this user');
            return;
        }

        setIsSubmittingReport(true);

        try {
            await axios.post(`/users/${profileUserId}/report`, {
                reason: reportReason,
                details: reportDetails
            });

            toast.success('Report submitted successfully. Thank you for helping us keep the community safe!', {
                duration: 5000,
                icon: '✅'
            });

            setIsReportModalOpen(false);
            setReportReason('');
            setReportDetails('');
        } catch (error) {
            toast.error(error.response?.data?.error || 'Failed to submit report');
        } finally {
            setIsSubmittingReport(false);
        }
    };


    const tabs = [
        { name: 'Stats', path: `/profile/${username}`, icon: LayoutDashboard },
        { name: 'Games', path: `/profile/${username}/games`, icon: Gamepad2 },
        { name: 'Collections', path: `/profile/${username}/collections`, icon: PlayingCardsFan },
        { name: 'Reviews', path: `/profile/${username}/reviews`, icon: Star },
        { name: 'Activity', path: `/profile/${username}/activity`, icon: LayoutList },
        { name: 'Likes', path: `/profile/${username}/likes`, icon: Heart },
        { name: 'Social', path: `/profile/${username}/social`, icon: Users },
    ];

    const currentPath = location.pathname;

    // Verificar si es una ruta válida de perfil
    const isValidRoute = tabs.some(tab =>
        location.pathname === tab.path || location.pathname.startsWith(tab.path + '/')
    );
    const displayBanner = isOwner ? user?.banner_url : gamesHook.profileBannerUrl;
    const bannerImage = displayBanner ? (displayBanner.startsWith('http') ? displayBanner : `${ASSETS_BASE_URL}${displayBanner}`) : null;

    // Si el usuario no existe la API devuelve ese mensaje de error específico
    if (gamesHook.error === 'Usuario no encontrado') {
        return <NotFound />;
    }

    const focusClasses = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus';
    const socialChipClasses = `flex items-center gap-1.5 px-2 py-1 rounded-md bg-surface-deep/75 hover:bg-surface-hover backdrop-blur-sm border border-line text-ink-primary text-xs font-medium transition-colors ${focusClasses}`;

    return (
        <div className="min-h-screen bg-surface-canvas overflow-x-hidden w-full relative">
            <Navbar />

            {/* HEADER HERO ────────── */}
            <div className="relative w-full min-w-0 min-h-[380px] bg-surface-card border-b border-line flex flex-col justify-end pt-32 pb-8 px-4 sm:px-6 lg:px-8 focus:outline-none" tabIndex="-1">
                {/* FONDO BANNER (Absoluto) */}
                {bannerImage ? (
                    <>
                        <div
                            className="absolute inset-0 bg-cover bg-center pointer-events-none"
                            style={{ backgroundImage: `url(${bannerImage})` }}
                        />
                        {/* Gradiente oscuro superior (para que se lea la NavBar) e inferior (para que se lean los textos del perfil) */}
                        <div className="absolute inset-0 bg-gradient-to-b from-surface-canvas/90 via-black/30 to-surface-canvas/95" />
                        <div className="absolute inset-0 bg-black/40" />
                    </>
                ) : (
                    <div className="absolute inset-0 bg-gradient-to-tr from-surface-deep to-surface-elevated/40" />
                )}

                {/* CONTENIDO DEL HEADER (Relativo) */}
                <div className="relative z-10 max-w-7xl mx-auto w-full min-w-0 flex flex-col md:flex-row justify-between items-start md:items-end gap-5 flex-wrap">
                    <div className="flex flex-col sm:flex-row items-start sm:items-end gap-4 sm:gap-6 shrink-0 max-w-full min-w-0">
                        {/* Avatar */}
                        <div className="relative shrink-0">
                            <div className="w-24 h-24 sm:w-36 sm:h-36 rounded-full overflow-hidden border-4 border-surface-canvas shadow-2xl shadow-black/70 bg-surface-card flex items-center justify-center">
                                {isOwner ? (
                                    <img
                                        src={getAvatarUrl(user, { animated: true })}
                                        alt="Avatar"
                                        className="w-full h-full object-cover bg-surface-card"
                                    />
                                ) : (
                                    <img
                                        src={getAvatarUrl({
                                            avatar_url: gamesHook.profileAvatarUrl,
                                            avatar_static_url: gamesHook.profileAvatarStaticUrl
                                        }, { animated: true })}
                                        alt="Avatar"
                                        className="w-full h-full object-cover bg-surface-card"
                                    />
                                )}
                            </div>
                            {/* Hidden inputs keep existing functionality */}
                            {isOwner && (
                                <>
                                    <input
                                        type="file"
                                        ref={hiddenFileInputRef}
                                        className="hidden"
                                        accept="image/png, image/jpeg, image/jpg, image/webp, image/gif"
                                        onChange={handleFileChange}
                                    />
                                    <input
                                        type="file"
                                        ref={hiddenBannerInputRef}
                                        className="hidden"
                                        accept="image/png, image/jpeg, image/jpg, image/webp"
                                        onChange={handleBannerFileChange}
                                    />
                                </>
                            )}
                        </div>

                        {/* Texto */}
                        <div className="mb-2 min-w-0">
                            <div className="flex items-center gap-3 flex-wrap">
                                <h2 className="text-3xl sm:text-4xl font-extrabold text-ink-primary drop-shadow-md flex items-center gap-3 flex-wrap break-words max-w-full min-w-0">
                                    <span className="truncate max-w-full min-w-0">{isOwner ? `${user?.username}` : `${username}`}</span>
                                    {/* Temporarily showing badge to see design */}
                                    <SupporterBadge className="shrink-0" />
                                </h2>
                                <button
                                    type="button"
                                    onClick={handleShareProfile}
                                    aria-label="Copy profile link"
                                    className={`text-ink-secondary hover:text-ink-primary rounded-md p-1 transition-colors mt-2 cursor-pointer ${focusClasses}`}
                                    title="Copy profile link"
                                >
                                    <LinkIcon size={20} strokeWidth={2.5} />
                                </button>
                                {(!isOwner && user) && (
                                    <button
                                        type="button"
                                        onClick={handleReportProfile}
                                        aria-label="Report Profile"
                                        className={`text-ink-muted hover:text-rose-400 rounded-md p-1 transition-colors mt-2 cursor-pointer ${focusClasses}`}
                                        title="Report Profile"
                                    >
                                        <Flag size={18} strokeWidth={2.5} />
                                    </button>
                                )}
                            </div>

                            {/* Bio */}
                            {profileBio && (
                                <p className="mt-2 text-sm text-ink-secondary italic max-w-full sm:max-w-sm drop-shadow-sm line-clamp-2">{profileBio}</p>
                            )}

                            {/* Social Links */}
                            {(profileSocialTwitch || profileSocialDiscord || profileSocialSteam) && (
                                <div className="flex items-center gap-2 mt-2 flex-wrap min-w-0">
                                    {profileSocialTwitch && (
                                        <a
                                            href={`https://twitch.tv/${sanitizeSocialHandle(profileSocialTwitch)}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            title={`Twitch: ${sanitizeSocialHandle(profileSocialTwitch)}`}
                                            className={socialChipClasses}
                                        >
                                            <TwitchIcon className="w-4 h-4" />
                                            {sanitizeSocialHandle(profileSocialTwitch)}
                                        </a>
                                    )}
                                    {profileSocialDiscord && (
                                        <span
                                            title={`Discord: ${sanitizeSocialHandle(profileSocialDiscord)}`}
                                            className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-surface-deep/75 backdrop-blur-sm border border-line text-ink-primary text-xs font-medium cursor-default select-all"
                                        >
                                            <DiscordIcon className="w-4 h-4" />
                                            {sanitizeSocialHandle(profileSocialDiscord)}
                                        </span>
                                    )}
                                    {profileSocialSteam && (
                                        <a
                                            href={`https://steamcommunity.com/id/${sanitizeSocialHandle(profileSocialSteam)}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            title={`Steam: ${sanitizeSocialHandle(profileSocialSteam)}`}
                                            className={socialChipClasses}
                                        >
                                            <SteamIcon className="w-4 h-4" />
                                            {sanitizeSocialHandle(profileSocialSteam)}
                                        </a>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>

                    {isOwner && (
                        <div className="flex flex-wrap gap-3 mb-2 shrink-0 w-full md:w-auto">
                            <button
                                type="button"
                                onClick={() => setIsCustomizationModalOpen(true)}
                                className={`flex items-center gap-2 px-5 py-2 bg-surface-elevated/90 hover:bg-surface-hover text-ink-primary rounded-full font-bold transition-all shadow-lg backdrop-blur-md cursor-pointer ${focusClasses}`}
                            >
                                <Pencil size={18} />
                                Customize
                            </button>
                            <button
                                type="button"
                                onClick={() => navigate('/settings')}
                                className={`flex items-center gap-2 px-5 py-2 bg-action hover:bg-action-hover active:bg-action-active text-action-ink rounded-full font-bold transition-all shadow-lg cursor-pointer ${focusClasses}`}
                            >
                                <SettingsIcon size={18} />
                                Settings
                            </button>
                        </div>
                    )}

                    {!isOwner && user && profileUserId && (
                        <div className="flex flex-wrap gap-3 mb-2 shrink-0 w-full md:w-auto">
                            <button
                                type="button"
                                onClick={handleToggleFollow}
                                disabled={followLoading}
                                className={`flex items-center gap-2 px-5 py-2 rounded-full font-bold transition-all shadow-lg backdrop-blur-md disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${focusClasses}
                                        ${isFollowing
                                        ? 'bg-surface-elevated/90 hover:bg-surface-hover text-ink-primary border border-line'
                                        : 'bg-action hover:bg-action-hover active:bg-action-active text-action-ink'
                                    }`}
                            >
                                {isFollowing ? (
                                    <>
                                        <UserMinus size={18} />
                                        Unfollow
                                    </>
                                ) : (
                                    <>
                                        <UserPlus size={18} />
                                        Follow
                                    </>
                                )}
                            </button>
                        </div>
                    )}
                </div>
            </div>

            <main className="max-w-7xl mx-auto pt-6 pb-12 px-4 sm:px-6 lg:px-8">
                {(!isOwner && !gamesHook.isProfilePublic) ? (
                    <div className="flex flex-col items-center justify-center py-24 bg-surface-card rounded-xl shadow-lg shadow-black/40 relative overflow-hidden mt-8">
                        <div className="relative p-5 rounded-full mb-6">
                            <Lock className="text-action" size={56} strokeWidth={1.5} />
                        </div>
                        <h3 className="text-3xl font-bold text-ink-primary mb-3 tracking-wide">Private Profile</h3>
                        <p className="text-ink-secondary max-w-md text-center leading-relaxed">
                            {username} has chosen to keep their profile private.
                        </p>
                    </div>
                ) : (
                    <>
                        {/* Recomendación de vincular Steam (solo en el perfil propio) */}
                        {isOwner && !emptyGamesTabShowsPrompt && (
                            <SteamLinkBanner prompt={steamPrompt} />
                        )}

                        {/* Tab Navigation */}
                        <div className="border-b border-line-subtle mb-8 overflow-x-auto lg:overflow-x-visible custom-scrollbar">
                            <nav className="-mb-px flex space-x-6 sm:space-x-8 px-1">
                                {tabs.map((tab) => {
                                    const isActive =
                                        tab.path === `/profile/${username}`
                                            ? currentPath === tab.path
                                            : currentPath.startsWith(tab.path);

                                    const Icon = tab.icon;

                                    return (
                                        <Link
                                            key={tab.name}
                                            to={tab.path}
                                            className={`
                                                flex items-center whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors ${focusClasses}
                                                ${isActive
                                                    ? 'border-selection text-selection'
                                                    : 'border-transparent text-ink-secondary hover:text-ink-primary hover:border-line-strong'
                                                }
                                            `}
                                        >
                                            <Icon className="mr-2" size={18} />
                                            {tab.name}
                                        </Link>
                                    );
                                })}
                            </nav>
                        </div>

                        {/* Pasamos el hook entero y el estado isOwner usando context */}
                        <Outlet context={{ ...gamesHook, collections, isOwner, steamPrompt }} />
                    </>
                )}
            </main>

            {/* Importación de Steam abierta desde el banner o el estado vacío */}
            {isOwner && (
                <SteamImportModal
                    isOpen={steamPrompt.importModalOpen}
                    onClose={steamPrompt.closeImport}
                    onImported={steamPrompt.handleImported}
                />
            )}

            {/* Customization Options Modal */}
            {isCustomizationModalOpen && isOwner && (
                <div className="fixed inset-0 z-[300] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-surface-elevated border border-line rounded-xl max-w-lg w-full p-6 relative shadow-2xl shadow-black/70">
                        <button
                            type="button"
                            onClick={() => setIsCustomizationModalOpen(false)}
                            aria-label="Close modal"
                            className={`absolute top-4 right-4 text-ink-secondary hover:text-ink-primary hover:bg-surface-hover rounded-lg p-1 transition-colors cursor-pointer ${focusClasses}`}
                        >
                            <X size={20} />
                        </button>
                        <h3 className="text-xl font-bold text-ink-primary mb-6">Customize Profile</h3>

                        <div className="space-y-6">
                            {/* Avatar Section */}
                            <div>
                                <h4 className="text-ink-secondary font-semibold mb-3 flex items-center gap-2 text-sm uppercase tracking-wider">
                                    <UserIcon size={16} /> Avatar
                                </h4>
                                <div className="flex gap-3">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setIsCustomizationModalOpen(false);
                                            handleAvatarClick();
                                        }}
                                        className={`flex-1 py-3 px-4 bg-surface-card hover:bg-surface-hover border border-line hover:border-line-strong rounded-lg text-ink-primary font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer ${focusClasses}`}
                                    >
                                        <Camera size={18} />
                                        Change Avatar
                                    </button>
                                    {user?.avatar_url && !user.avatar_url.includes('default') && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setIsCustomizationModalOpen(false);
                                                handleDeleteAvatar();
                                            }}
                                            aria-label="Delete Avatar"
                                            className={`px-4 py-3 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 rounded-lg text-rose-400 font-medium flex items-center justify-center transition-colors cursor-pointer ${focusClasses}`}
                                            title="Delete Avatar"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* Banner Section */}
                            <div>
                                <h4 className="text-ink-secondary font-semibold mb-3 flex items-center gap-2 text-sm uppercase tracking-wider">
                                    <ImageIcon size={16} /> Cover Banner
                                </h4>
                                <div className="flex gap-3">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setIsCustomizationModalOpen(false);
                                            handleBannerClick();
                                        }}
                                        className={`flex-1 py-3 px-4 bg-surface-card hover:bg-surface-hover border border-line hover:border-line-strong rounded-lg text-ink-primary font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer ${focusClasses}`}
                                    >
                                        <Camera size={18} />
                                        Change Cover
                                    </button>
                                    {user?.banner_url && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setIsCustomizationModalOpen(false);
                                                handleDeleteBanner();
                                            }}
                                            aria-label="Delete Banner"
                                            className={`px-4 py-3 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 rounded-lg text-rose-400 font-medium flex items-center justify-center transition-colors cursor-pointer ${focusClasses}`}
                                            title="Delete Banner"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Report Profile Modal */}
            {isReportModalOpen && (
                <div className="fixed inset-0 z-[300] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-surface-elevated border border-line rounded-xl max-w-lg w-full p-6 relative shadow-2xl shadow-black/70">
                        <button
                            type="button"
                            onClick={() => {
                                setIsReportModalOpen(false);
                                setReportReason('');
                                setReportDetails('');
                            }}
                            aria-label="Close modal"
                            className={`absolute top-4 right-4 text-ink-secondary hover:text-ink-primary hover:bg-surface-hover rounded-lg p-1 transition-colors cursor-pointer ${focusClasses}`}
                        >
                            <X size={20} />
                        </button>

                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2 bg-rose-500/10 rounded-lg">
                                <Flag size={20} className="text-rose-400" />
                            </div>
                            <h3 className="text-xl font-bold text-ink-primary">Report Profile</h3>
                        </div>

                        <form onSubmit={handleSubmitReport} className="space-y-5">
                            <div>
                                <label className="block text-sm font-medium text-ink-secondary mb-2">Reason</label>
                                <CustomSelect
                                    options={[
                                        { value: 'inappropriate_avatar', label: 'Inappropriate Avatar' },
                                        { value: 'inappropriate_banner', label: 'Inappropriate Banner' },
                                        { value: 'inappropriate_bio', label: 'Inappropriate Bio' },
                                        { value: 'harassment', label: 'Harassment or Hate Speech' },
                                        { value: 'impersonation', label: 'Impersonation' },
                                        { value: 'spam', label: 'Spam' },
                                        { value: 'other', label: 'Other' },
                                    ]}
                                    value={reportReason}
                                    onChange={setReportReason}
                                    className="w-full"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-ink-secondary mb-2">Additional Details (Optional)</label>
                                <textarea
                                    value={reportDetails}
                                    onChange={(e) => setReportDetails(e.target.value)}
                                    placeholder="Provide any extra context..."
                                    className={`w-full bg-surface-deep border border-line hover:border-line-strong rounded-lg px-4 py-3 text-ink-primary placeholder:text-ink-muted focus:border-selection transition-colors min-h-[120px] resize-none ${focusClasses}`}
                                />
                            </div>

                            <div className="pt-2 flex gap-3">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsReportModalOpen(false);
                                        setReportReason('');
                                        setReportDetails('');
                                    }}
                                    className={`flex-1 py-3 px-4 bg-surface-card hover:bg-surface-hover text-ink-primary rounded-lg font-semibold transition-colors border border-line cursor-pointer ${focusClasses}`}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSubmittingReport || !reportReason}
                                    className={`flex-[2] py-3 px-4 bg-rose-500 hover:bg-rose-600 text-ink-primary rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${focusClasses}`}
                                >
                                    {isSubmittingReport ? 'Sending Report...' : 'Submit Report'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <ConfirmModal
                isOpen={confirmModal.isOpen}
                title={confirmModal.title}
                message={confirmModal.message}
                variant={confirmModal.variant}
                isLoading={confirmModal.isLoading}
                onConfirm={confirmModal.onConfirm}
                onCancel={() => setConfirmModal({ isOpen: false, title: '', message: '', onConfirm: () => { }, variant: 'default', isLoading: false })}
            />
            <Footer />
        </div>
    );
};

export default ProfileLayout;
