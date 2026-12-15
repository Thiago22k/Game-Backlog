import { useEffect, useRef, useState } from 'react';
import { Outlet, useNavigate, useParams, useLocation, Link } from 'react-router-dom';
import { CalendarDays, Star, LayoutDashboard, Gamepad2, PlayingCardsFan, Lock, Camera, Trash2, Pencil, X, Settings as SettingsIcon, Image as ImageIcon, User as UserIcon, Link as LinkIcon, LayoutList, Heart, Flag, UserPlus, UserMinus, Users, Award, Check } from 'lucide-react';
import CustomSelect from '../../components/common/CustomSelect';
import { useAuth } from '../../context/AuthContext';
import { useGames } from '../../hooks/useGames';
import { useCollections } from '../../hooks/useCollections';
import { useFollow } from '../../hooks/useFollow';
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
import ConfirmModal from '../../components/common/ConfirmModal';
import { getAvatarUrl } from '../../utils/avatar';
import { resolveBadgeComponent } from '../../components/profile/badges/badgeRegistry';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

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

    // Estado de Badges y Tiers
    const [badgesData, setBadgesData] = useState(null);
    const [badgesLoading, setBadgesLoading] = useState(true);
    const [selectedGroupKeysDraft, setSelectedGroupKeysDraft] = useState([]);
    const [isSavingBadges, setIsSavingBadges] = useState(false);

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

    const steamPrompt = useSteamLinkPrompt({
        enabled: isOwner,
        onImported: () => getUserGames(username, null, false),
    });

    const emptyGamesTabShowsPrompt =
        isOwner &&
        location.pathname.startsWith(`/profile/${username}/games`) &&
        (gamesHook.loading || games.length === 0);

    const profileBio = isOwner ? user?.bio : gamesHook.profileBio;

    usePageTitle(`${displayUsername}'s Profile`);

    const fetchUserBadges = async (targetUsername) => {
        setBadgesLoading(true);
        try {
            const res = await axios.get(`/badges/user/${targetUsername}`);
            setBadgesData(res.data);
            setSelectedGroupKeysDraft(res.data.featuredGroupKeys || []);
        } catch (err) {
            console.error('Error fetching profile badges:', err);
            setBadgesData({ displayedBadges: [], featuredGroupKeys: [], badges: [], upcomingBadges: [] });
        } finally {
            setBadgesLoading(false);
        }
    };

    useEffect(() => {
        if (username) {
            getUserGames(username);
            getUserCollections(username, false);
            fetchUserBadges(username);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [username]);

    useEffect(() => {
        const fetchFollow = async () => {
            if (user && !isOwner && profileUserId) {
                const status = await checkFollowStatus(profileUserId);
                setIsFollowing(status);
            }
        };
        fetchFollow();
    }, [user, isOwner, profileUserId, checkFollowStatus]);

    const displayedBadges = badgesData?.displayedBadges || [];
    const unlockedBadges = (badgesData?.badges || []).filter((b) => b.unlocked);
    const currentFeaturedKeys = badgesData?.featuredGroupKeys || [];

    const openCustomizeBadges = () => {
        setSelectedGroupKeysDraft(currentFeaturedKeys);
        setIsCustomizationModalOpen(true);
    };

    const handleToggleDraftBadge = (groupKey) => {
        setSelectedGroupKeysDraft((prev) => {
            if (prev.includes(groupKey)) {
                return prev.filter((item) => item !== groupKey);
            }
            if (prev.length >= 3) {
                toast.error('You can display up to 3 badges on your profile');
                return prev;
            }
            return [...prev, groupKey];
        });
    };

    const handleSaveBadges = async () => {
        setIsSavingBadges(true);
        try {
            await axios.put('/badges/featured', {
                badges: selectedGroupKeysDraft,
            });
            await fetchUserBadges(username);
            toast.success('Profile badges updated');
        } catch (error) {
            toast.error(error.response?.data?.error || 'Error saving badges');
        } finally {
            setIsSavingBadges(false);
        }
    };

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
            updateUser({ banner_url: res.data.user.banner_url });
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
        { name: 'Sessions', path: `/profile/${username}/sessions`, icon: CalendarDays },
        { name: 'Collections', path: `/profile/${username}/collections`, icon: PlayingCardsFan },
        { name: 'Reviews', path: `/profile/${username}/reviews`, icon: Star },
        { name: 'Badges', path: `/profile/${username}/badges`, icon: Award },
        { name: 'Activity', path: `/profile/${username}/activity`, icon: LayoutList },
        { name: 'Likes', path: `/profile/${username}/likes`, icon: Heart },
        { name: 'Social', path: `/profile/${username}/social`, icon: Users },
    ];

    const currentPath = location.pathname;
    const displayBanner = isOwner ? user?.banner_url : gamesHook.profileBannerUrl;
    const bannerImage = displayBanner ? (displayBanner.startsWith('http') ? displayBanner : `${ASSETS_BASE_URL}${displayBanner}`) : null;

    if (gamesHook.error === 'Usuario no encontrado') {
        return <NotFound />;
    }

    const focusClasses = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus';
    const hasBadgeChanges =
        JSON.stringify(selectedGroupKeysDraft) !== JSON.stringify(currentFeaturedKeys);

    return (
        <div className="min-h-screen bg-surface-canvas overflow-x-hidden w-full relative">
            <Navbar />

            {/* HEADER HERO ────────── */}
            <div
                className="relative w-full min-w-0 min-h-[380px] bg-surface-card border-b border-line flex flex-col justify-end pt-32 pb-8 px-4 sm:px-6 lg:px-8 focus:outline-none"
                tabIndex="-1"
            >
                {bannerImage ? (
                    <>
                        <div
                            className="absolute inset-0 bg-cover bg-center pointer-events-none"
                            style={{ backgroundImage: `url(${bannerImage})` }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-surface-canvas via-surface-canvas/55 to-transparent" />
                        <div className="absolute inset-0 bg-black/40" />
                    </>
                ) : (
                    <div className="absolute inset-0 bg-gradient-to-tr from-surface-deep to-surface-elevated/40" />
                )}

                <div className="relative z-10 max-w-7xl mx-auto w-full min-w-0">
                    <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                        <div className="flex flex-col sm:flex-row items-start sm:items-end gap-4 sm:gap-6 flex-1 min-w-0">
                            <div className="relative shrink-0">
                                <div className="w-24 h-24 sm:w-36 sm:h-36 rounded-full overflow-hidden border-4 border-surface-canvas shadow-2xl shadow-black/70 bg-surface-card flex items-center justify-center">
                                    <img
                                        src={
                                            isOwner
                                                ? getAvatarUrl(user, { animated: true })
                                                : getAvatarUrl(
                                                    {
                                                        avatar_url: gamesHook.profileAvatarUrl,
                                                        avatar_static_url: gamesHook.profileAvatarStaticUrl,
                                                    },
                                                    { animated: true }
                                                )
                                        }
                                        alt="Avatar"
                                        className="w-full h-full object-cover bg-surface-card"
                                    />
                                </div>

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

                            <div className="flex-1 min-w-0 pb-1">
                                <div className="flex items-center gap-3 flex-wrap">
                                    <h1 className="text-3xl sm:text-4xl font-extrabold text-ink-primary drop-shadow-md truncate max-w-full">
                                        {isOwner ? user?.username : username}
                                    </h1>

                                    {displayedBadges.length > 0 && (
                                        <Link
                                            to={`/profile/${username}/badges`}
                                            className="inline-flex items-center gap-2 flex-wrap text-3xl sm:text-4xl"
                                            title="View profile badges"
                                        >
                                            {displayedBadges.slice(0, 3).map((b) => {
                                                const BadgeComponent = resolveBadgeComponent(b.slug);
                                                if (!BadgeComponent) return null;
                                                return <BadgeComponent key={b.groupKey} className="shrink-0" />;
                                            })}
                                        </Link>
                                    )}
                                </div>

                                {profileBio && (
                                    <p className="mt-2.5 text-sm text-ink-secondary italic max-w-xl drop-shadow-sm line-clamp-2">
                                        {profileBio}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="flex items-center gap-2.5 shrink-0 w-full sm:w-auto pb-1">
                            <button
                                type="button"
                                onClick={handleShareProfile}
                                aria-label="Copy profile link"
                                title="Copy profile link"
                                className={`p-2.5 bg-surface-elevated/90 hover:bg-surface-hover border border-line text-ink-secondary hover:text-ink-primary rounded-full transition-all shadow-lg backdrop-blur-md cursor-pointer ${focusClasses}`}
                            >
                                <LinkIcon size={17} strokeWidth={2.2} />
                            </button>

                            {!isOwner && user && (
                                <button
                                    type="button"
                                    onClick={handleReportProfile}
                                    aria-label="Report Profile"
                                    title="Report Profile"
                                    className={`p-2.5 bg-surface-elevated/90 hover:bg-surface-hover border border-line text-ink-secondary hover:text-rose-400 rounded-full transition-all shadow-lg backdrop-blur-md cursor-pointer ${focusClasses}`}
                                >
                                    <Flag size={17} strokeWidth={2.2} />
                                </button>
                            )}

                            {isOwner && (
                                <>
                                    <button
                                        type="button"
                                        onClick={openCustomizeBadges}
                                        className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-2 bg-surface-elevated/90 hover:bg-surface-hover border border-line text-ink-primary rounded-full font-bold text-sm transition-all shadow-lg backdrop-blur-md cursor-pointer ${focusClasses}`}
                                    >
                                        <Pencil size={16} />
                                        Customize
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => navigate('/settings')}
                                        className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-2 bg-action hover:bg-action-hover active:bg-action-active text-action-ink rounded-full font-bold text-sm transition-all shadow-lg cursor-pointer ${focusClasses}`}
                                    >
                                        <SettingsIcon size={16} />
                                        Settings
                                    </button>
                                </>
                            )}

                            {!isOwner && user && profileUserId && (
                                <button
                                    type="button"
                                    onClick={handleToggleFollow}
                                    disabled={followLoading}
                                    className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-2 rounded-full font-bold text-sm transition-all shadow-lg backdrop-blur-md disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${focusClasses} ${isFollowing
                                        ? 'bg-surface-elevated/90 hover:bg-surface-hover text-ink-primary border border-line'
                                        : 'bg-action hover:bg-action-hover active:bg-action-active text-action-ink'
                                        }`}
                                >
                                    {isFollowing ? (
                                        <>
                                            <UserMinus size={16} />
                                            Unfollow
                                        </>
                                    ) : (
                                        <>
                                            <UserPlus size={16} />
                                            Follow
                                        </>
                                    )}
                                </button>
                            )}
                        </div>
                    </div>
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
                        {isOwner && !emptyGamesTabShowsPrompt && (
                            <SteamLinkBanner prompt={steamPrompt} />
                        )}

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

                        <Outlet
                            context={{
                                ...gamesHook,
                                collections,
                                isOwner,
                                steamPrompt,
                                badgesData,
                                badgesLoading,
                                openCustomizeBadges,
                            }}
                        />
                    </>
                )}
            </main>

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
                    <div className="bg-surface-elevated rounded-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 relative shadow-2xl shadow-black/70">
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
                                <h4 className="text-ink-secondary font-semibold mb-3 flex items-center gap-2 text-xs uppercase tracking-wider">
                                    <UserIcon size={15} /> Avatar
                                </h4>
                                <div className="flex gap-3">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setIsCustomizationModalOpen(false);
                                            handleAvatarClick();
                                        }}
                                        className={`flex-1 py-3 px-4 bg-surface-card hover:bg-surface-hover rounded-xl text-ink-primary font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer ${focusClasses}`}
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
                                            className={`px-4 py-3 bg-rose-500/10 hover:bg-rose-500/20 rounded-xl text-rose-400 font-medium flex items-center justify-center transition-colors cursor-pointer ${focusClasses}`}
                                            title="Delete Avatar"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* Banner Section */}
                            <div>
                                <h4 className="text-ink-secondary font-semibold mb-3 flex items-center gap-2 text-xs uppercase tracking-wider">
                                    <ImageIcon size={15} /> Cover Banner
                                </h4>
                                <div className="flex gap-3">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setIsCustomizationModalOpen(false);
                                            handleBannerClick();
                                        }}
                                        className={`flex-1 py-3 px-4 bg-surface-card hover:bg-surface-hover rounded-xl text-ink-primary font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer ${focusClasses}`}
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
                                            className={`px-4 py-3 bg-rose-500/10 hover:bg-rose-500/20 rounded-xl text-rose-400 font-medium flex items-center justify-center transition-colors cursor-pointer ${focusClasses}`}
                                            title="Delete Banner"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* Profile Badges Section (Solo Desbloqueados · Mayor Tier · Max 3) */}
                            <div className="pt-2">
                                <div className="flex items-center justify-between mb-3">
                                    <h4 className="text-ink-secondary font-semibold flex items-center gap-2 text-xs uppercase tracking-wider">
                                        <Award size={15} /> Profile Badges
                                    </h4>
                                    <span className="text-xs font-bold text-selection">
                                        {selectedGroupKeysDraft.length} / 3 selected
                                    </span>
                                </div>

                                {unlockedBadges.length === 0 ? (
                                    <div className="bg-surface-deep rounded-xl p-5 text-center space-y-2">
                                        <p className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                                            No badges unlocked yet
                                        </p>
                                        <Link
                                            to={`/profile/${username}/badges`}
                                            onClick={() => setIsCustomizationModalOpen(false)}
                                            className="inline-block text-xs font-bold text-action hover:underline"
                                        >
                                            View how to unlock badges →
                                        </Link>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        {unlockedBadges.map((item) => {
                                            const BadgeComponent = resolveBadgeComponent(item.activeSlug);
                                            const isSelected = selectedGroupKeysDraft.includes(item.groupKey);
                                            const selectionIndex = selectedGroupKeysDraft.indexOf(item.groupKey);

                                            return (
                                                <button
                                                    key={item.groupKey}
                                                    type="button"
                                                    onClick={() => handleToggleDraftBadge(item.groupKey)}
                                                    className={`text-left p-3.5 rounded-xl transition-all flex flex-col justify-between gap-2 cursor-pointer ${focusClasses} ${isSelected
                                                        ? 'bg-surface-card ring-2 ring-selection shadow-md shadow-black/40'
                                                        : 'bg-surface-card hover:bg-surface-hover'
                                                        }`}
                                                >
                                                    <div className="flex items-center justify-between gap-2 w-full">
                                                        <div className="text-3xl">
                                                            {BadgeComponent && <BadgeComponent />}
                                                        </div>

                                                        <span
                                                            className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black ${isSelected
                                                                ? 'bg-selection text-selection-ink'
                                                                : 'bg-surface-deep text-ink-muted'
                                                                }`}
                                                        >
                                                            {isSelected ? selectionIndex + 1 : <Check size={13} className="opacity-0" />}
                                                        </span>
                                                    </div>

                                                    <div className="flex items-center justify-between gap-2">
                                                        <span className="text-xs font-bold text-ink-primary">
                                                            {item.name}
                                                        </span>
                                                        {item.totalTiers > 1 && (
                                                            <span className="text-[10px] font-black uppercase tracking-wider text-selection bg-selection/10 px-2 py-0.5 rounded-full">
                                                                Tier {item.currentTier}/{item.totalTiers}
                                                            </span>
                                                        )}
                                                    </div>
                                                </button>
                                            );
                                        })}
                                    </div>
                                )}

                                {hasBadgeChanges && (
                                    <div className="mt-4 flex justify-end">
                                        <button
                                            type="button"
                                            onClick={handleSaveBadges}
                                            disabled={isSavingBadges}
                                            className={`px-5 py-2 rounded-xl bg-action hover:bg-action-hover active:bg-action-active text-action-ink text-sm font-bold transition-colors disabled:opacity-50 cursor-pointer ${focusClasses}`}
                                        >
                                            {isSavingBadges ? 'Saving...' : 'Save Badges'}
                                        </button>
                                    </div>
                                )}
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