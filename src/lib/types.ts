export type Language = 'EN' | 'FR' | 'ES' | 'NL' | 'DE';

export interface User {
  id: string;
  username: string;
  email: string;
  passwordHash?: string;
  role: 'user' | 'admin' | 'guest';
  cashBalance: number;
  bonusCash: number;
  eazeCoins: number;
  level: number;
  xp: number;
  gamesPlayed: number;
  gamesWon: number;
  totalWonEur: number;
  kycTier: 0 | 1 | 2 | 3;
  kycStatus: 'none' | 'pending' | 'approved' | 'rejected';
  country: string;
  referralCode: string;
  loginStreak: number;
  lastLoginBonusDate: string;
  soundEnabled: boolean;
  banned: boolean;
  createdAt: string;
}

export interface CompetitionTier {
  id: string;
  name: 'Practice' | 'Starter' | 'Rookie Royal' | 'Cash Clash' | 'Gold Gala';
  entryType: 'coins' | 'cash';
  entryAmount: number;
  prizeCash: number;
  prizeCoins: number;
  playersCount: number;
  isGold?: boolean;
}

export interface GameConfig {
  slug: string;
  name: string;
  subtitle: string;
  activePlayers: number;
  hasTrophy?: boolean;
  hasBlitz?: boolean;
  category: 'Cards' | 'Puzzle' | 'Arcade' | 'Board' | 'Sports';
  gradient: string;
  accentColor: string;
  emoji: string;
  description: string;
  howToPlaySlides: { title: string; body: string }[];
  strategyTips: string[];
  enabled: boolean;
}

export interface MatchRecord {
  id: string;
  userId: string;
  username: string;
  gameSlug: string;
  gameName: string;
  mode: 'Regular' | 'Blitz';
  tierName: string;
  entryType: 'coins' | 'cash';
  entryAmount: number;
  score: number;
  opponentScore: number;
  opponentName: string;
  status: 'completed' | 'active';
  won: boolean;
  prizeCash: number;
  prizeCoins: number;
  createdAt: string;
}

export interface Transaction {
  id: string;
  userId: string;
  username: string;
  type: 'deposit' | 'withdrawal' | 'entry_fee' | 'prize_win' | 'bonus' | 'coin_pack';
  amount: number;
  currency: 'EUR' | 'COINS';
  status: 'completed' | 'pending' | 'rejected';
  method?: string;
  description: string;
  createdAt: string;
}

export interface WithdrawalRequest {
  id: string;
  userId: string;
  username: string;
  amount: number;
  fee: number;
  netAmount: number;
  iban: string;
  accountHolder: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export interface KycSubmission {
  id: string;
  userId: string;
  username: string;
  tier: 1 | 2 | 3;
  fullName: string;
  country: string;
  address?: string;
  dob?: string;
  documentType?: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export interface ReferralCodeItem {
  code: string;
  label: string;
  bonusEur: number;
}

export interface CustomLinkItem {
  label: string;
  url: string;
}

export interface PlatformSettings {
  siteName: string;
  welcomeBonusMaxEur: number;
  platformFeePercent: number;
  maintenanceMode: boolean;
  whatsappLink?: string;
  telegramLink?: string;
  referralCodes?: ReferralCodeItem[];
  customLinks?: CustomLinkItem[];
  defaultAuthor?: string;
  postsPerPage?: number;
  blogMetaDescription?: string;
  responsibleGamingNotice?: string;
  enableToc?: boolean;
  enableFaqJsonLd?: boolean;
  allowBlogIndexing?: boolean;
  blogCategories?: Array<{ name: string; slug: string; description?: string }>;
  blogTags?: string[];
  announcementText: string;
  totalPrizesAwardedEur: number;
}
