import SupporterBadge from './SupporterBadge';
import FounderBadge from './FounderBadge';
import CompletionistBadge from './CompletionistBadge';
import CompletionistT2Badge from './CompletionistT2Badge';
import CompletionistT3Badge from './CompletionistT3Badge';
import CriticBadge from './CriticBadge';
import CriticT2Badge from './CriticT2Badge';
import CriticT3Badge from './CriticT3Badge';
import CuratorBadge from './CuratorBadge';
import CuratorT2Badge from './CuratorT2Badge';
import CuratorT3Badge from './CuratorT3Badge';
import OneYearBadge from './OneYearBadge';
import TwoYearsBadge from './TwoYearsBadge';
import ThreeYearsBadge from './ThreeYearsBadge';
import SteamLinkedBadge from './SteamLinkedBadge';
import BacklogSlayerBadge from './BacklogSlayerBadge';
import BacklogSlayerT2Badge from './BacklogSlayerT2Badge';
import BacklogSlayerT3Badge from './BacklogSlayerT3Badge';
import DesktopPioneerBadge from './DesktopPioneerBadge';

export const BADGE_COMPONENTS = {
    supporter: SupporterBadge,
    founder: FounderBadge,
    steam_linked: SteamLinkedBadge,
    desktop_pioneer: DesktopPioneerBadge,

    completionist_1: CompletionistBadge,
    completionist_2: CompletionistT2Badge,
    completionist_3: CompletionistT3Badge,

    critic_1: CriticBadge,
    critic_2: CriticT2Badge,
    critic_3: CriticT3Badge,

    curator_1: CuratorBadge,
    curator_2: CuratorT2Badge,
    curator_3: CuratorT3Badge,

    backlog_slayer_1: BacklogSlayerBadge,
    backlog_slayer_2: BacklogSlayerT2Badge,
    backlog_slayer_3: BacklogSlayerT3Badge,

    '1_year_1': OneYearBadge,
    '1_year_2': TwoYearsBadge,
    '1_year_3': ThreeYearsBadge,
};

export const resolveBadgeComponent = (slug) => {
    if (!slug) return null;
    if (BADGE_COMPONENTS[slug]) return BADGE_COMPONENTS[slug];
    const baseKey = slug.replace(/_\d+$/, '_1');
    return BADGE_COMPONENTS[baseKey] || null;
};