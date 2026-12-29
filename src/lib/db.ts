import fs from 'fs';
import path from 'path';
import {
  GameConfig,
  KycSubmission,
  MatchRecord,
  PlatformSettings,
  Transaction,
  User,
  WithdrawalRequest,
} from './types';
import { INITIAL_GAMES } from './games-data';

export interface DatabaseSchema {
  users: User[];
  games: GameConfig[];
  matches: MatchRecord[];
  transactions: Transaction[];
  withdrawals: WithdrawalRequest[];
  kycSubmissions: KycSubmission[];
  settings: PlatformSettings;
}

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'db.json');

function createSeedData(): DatabaseSchema {
  const now = new Date().toISOString();
  return {
    users: [
      {
        id: 'admin-1',
        username: 'EazeAdmin',
        email: 'admin@eazegames.com',
        passwordHash: 'admin123',
        role: 'admin',
        cashBalance: 1250.0,
        bonusCash: 50.0,
        eazeCoins: 9999,
        level: 99,
        xp: 99500,
        gamesPlayed: 120,
        gamesWon: 95,
        totalWonEur: 2450.5,
        kycTier: 3,
        kycStatus: 'approved',
        country: 'Netherlands',
        referralCode: 'EAZEADMIN',
        loginStreak: 7,
        lastLoginBonusDate: '',
        soundEnabled: true,
        banned: false,
        createdAt: now,
      },
      {
        id: 'guest-default',
        username: 'Guest8570kyhz',
        email: 'guest@eazegames.local',
        passwordHash: 'guest',
        role: 'guest',
        cashBalance: 0,
        bonusCash: 0,
        eazeCoins: 100,
        level: 1,
        xp: 20,
        gamesPlayed: 0,
        gamesWon: 0,
        totalWonEur: 0,
        kycTier: 0,
        kycStatus: 'none',
        country: 'Netherlands',
        referralCode: 'GUEST8570',
        loginStreak: 0,
        lastLoginBonusDate: '',
        soundEnabled: true,
        banned: false,
        createdAt: now,
      },
      {
        id: 'top-1',
        username: 'Samtheman30',
        email: 'sam30@example.com',
        role: 'user',
        cashBalance: 4210.5,
        bonusCash: 0,
        eazeCoins: 14500,
        level: 150,
        xp: 150000,
        gamesPlayed: 4820,
        gamesWon: 3410,
        totalWonEur: 478788.96,
        kycTier: 3,
        kycStatus: 'approved',
        country: 'Germany',
        referralCode: 'SAM30WIN',
        loginStreak: 30,
        lastLoginBonusDate: now.slice(0, 10),
        soundEnabled: true,
        banned: false,
        createdAt: now,
      },
      {
        id: 'top-2',
        username: 'Sam0505',
        email: 'sam0505@example.com',
        role: 'user',
        cashBalance: 1890.0,
        bonusCash: 10,
        eazeCoins: 8200,
        level: 132,
        xp: 132000,
        gamesPlayed: 3510,
        gamesWon: 2390,
        totalWonEur: 315976.95,
        kycTier: 3,
        kycStatus: 'approved',
        country: 'Netherlands',
        referralCode: 'SAM0505',
        loginStreak: 14,
        lastLoginBonusDate: now.slice(0, 10),
        soundEnabled: true,
        banned: false,
        createdAt: now,
      },
      {
        id: 'top-3',
        username: 'Nowi2922',
        email: 'nowi@example.com',
        role: 'user',
        cashBalance: 940.25,
        bonusCash: 0,
        eazeCoins: 6400,
        level: 118,
        xp: 118000,
        gamesPlayed: 2980,
        gamesWon: 1920,
        totalWonEur: 261408.3,
        kycTier: 3,
        kycStatus: 'approved',
        country: 'Belgium',
        referralCode: 'NOWI2922',
        loginStreak: 7,
        lastLoginBonusDate: now.slice(0, 10),
        soundEnabled: true,
        banned: false,
        createdAt: now,
      },
      {
        id: 'top-4',
        username: 'DianaIonela15',
        email: 'diana@example.com',
        role: 'user',
        cashBalance: 1120.0,
        bonusCash: 5,
        eazeCoins: 5100,
        level: 109,
        xp: 109000,
        gamesPlayed: 2640,
        gamesWon: 1750,
        totalWonEur: 231557.77,
        kycTier: 3,
        kycStatus: 'approved',
        country: 'Romania',
        referralCode: 'DIANA15',
        loginStreak: 12,
        lastLoginBonusDate: now.slice(0, 10),
        soundEnabled: true,
        banned: false,
        createdAt: now,
      },
      {
        id: 'top-5',
        username: 'Neon13',
        email: 'neon13@example.com',
        role: 'user',
        cashBalance: 540.0,
        bonusCash: 15,
        eazeCoins: 3900,
        level: 84,
        xp: 84000,
        gamesPlayed: 1420,
        gamesWon: 910,
        totalWonEur: 148220.4,
        kycTier: 2,
        kycStatus: 'approved',
        country: 'Spain',
        referralCode: 'NEON13',
        loginStreak: 5,
        lastLoginBonusDate: now.slice(0, 10),
        soundEnabled: true,
        banned: false,
        createdAt: now,
      },
    ],
    games: INITIAL_GAMES,
    matches: [
      {
        id: 'm-1',
        userId: 'top-5',
        username: 'Neon13',
        gameSlug: 'solitaire',
        gameName: 'Solitaire',
        mode: 'Regular',
        tierName: 'Cash Clash',
        entryType: 'cash',
        entryAmount: 6,
        score: 8450,
        opponentScore: 7120,
        opponentName: 'LucasVD',
        status: 'completed',
        won: true,
        prizeCash: 10,
        prizeCoins: 60,
        createdAt: now,
      },
      {
        id: 'm-2',
        userId: 'top-1',
        username: 'Samtheman30',
        gameSlug: 'bubble-shooter',
        gameName: 'Bubble Shooter',
        mode: 'Blitz',
        tierName: 'Gold Gala',
        entryType: 'cash',
        entryAmount: 3,
        score: 14200,
        opponentScore: 11800,
        opponentName: 'ElenaK',
        status: 'completed',
        won: true,
        prizeCash: 14,
        prizeCoins: 30,
        createdAt: now,
      },
    ],
    transactions: [
      {
        id: 'tx-1',
        userId: 'top-5',
        username: 'Neon13',
        type: 'deposit',
        amount: 30,
        currency: 'EUR',
        status: 'completed',
        method: 'iDEAL',
        description: 'Deposit €30 + €30 Welcome Bonus',
        createdAt: now,
      },
      {
        id: 'tx-2',
        userId: 'top-5',
        username: 'Neon13',
        type: 'prize_win',
        amount: 10,
        currency: 'EUR',
        status: 'completed',
        description: 'Solitaire Cash Clash Win',
        createdAt: now,
      },
    ],
    withdrawals: [
      {
        id: 'wd-1',
        userId: 'top-4',
        username: 'DianaIonela15',
        amount: 150,
        fee: 1.5,
        netAmount: 148.5,
        iban: 'RO49AAAA1B31007593840000',
        accountHolder: 'Diana Ionela',
        status: 'pending',
        createdAt: now,
      },
    ],
    kycSubmissions: [
      {
        id: 'kyc-1',
        userId: 'top-5',
        username: 'Neon13',
        tier: 3,
        fullName: 'Carlos Mendez',
        country: 'Spain',
        address: 'Calle Mayor 42, Madrid',
        dob: '1995-04-18',
        documentType: 'Passport',
        status: 'pending',
        createdAt: now,
      },
    ],
    settings: {
      siteName: 'EazeGames',
      welcomeBonusMaxEur: 30,
      platformFeePercent: 16.6,
      maintenanceMode: false,
      announcementText: '€36M awarded in prizes 🏆',
      totalPrizesAwardedEur: 36420810,
    },
  };
}

export function readDb(): DatabaseSchema {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    const seed = createSeedData();
    fs.writeFileSync(DB_PATH, JSON.stringify(seed, null, 2), 'utf-8');
    return seed;
  }
  const raw = fs.readFileSync(DB_PATH, 'utf-8');
  return JSON.parse(raw) as DatabaseSchema;
}

export function writeDb(data: DatabaseSchema): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
}
