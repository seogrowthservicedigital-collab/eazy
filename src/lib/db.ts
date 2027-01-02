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
        passwordHash: 'EazeAdmin@2027',
        role: 'admin',
        cashBalance: 0,
        bonusCash: 0,
        eazeCoins: 0,
        level: 1,
        xp: 0,
        gamesPlayed: 0,
        gamesWon: 0,
        totalWonEur: 0,
        kycTier: 3,
        kycStatus: 'approved',
        country: 'Netherlands',
        referralCode: 'EAZEADMIN',
        loginStreak: 0,
        lastLoginBonusDate: '',
        soundEnabled: true,
        banned: false,
        createdAt: now,
      },
    ],
    games: INITIAL_GAMES,
    matches: [],
    transactions: [],
    withdrawals: [],
    kycSubmissions: [],
    settings: {
      siteName: 'EazeGames',
      welcomeBonusMaxEur: 30,
      platformFeePercent: 16.6,
      maintenanceMode: false,
      announcementText: 'Welcome to EazeGames',
      totalPrizesAwardedEur: 0,
      whatsappLink: '',
      telegramLink: '',
      referralCodes: [],
      customLinks: [],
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
