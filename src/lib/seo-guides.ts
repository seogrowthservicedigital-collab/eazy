import { INITIAL_GAMES } from './games-data';

export interface SeoGuide {
  slug: string;
  title: string;
  keyword: string;
  region: string;
  gameSlug: string;
  gameName: string;
}

const RUMMY_TOPICS = [
  'yono-rummy-game-apk-download',
  'all-yono-rummy-game-list',
  'yono-rummy-real-money-india',
  'yono-rummy-51-bonus-offer',
  'yono-rummy-upi-withdrawal',
  '13-card-yono-rummy-rules',
  'yono-rummy-tournaments-india',
  'yono-rummy-strategy-pure-sequence',
  'gin-rummy-yono-cash-prizes',
  'yono-rummy-points-calculation-guide',
  'yono-rummy-joker-card-tips-tricks',
  'best-yono-rummy-app-instant-payout',
  'yono-rummy-club-worldwide-championship',
  'yono-pool-rummy-101-201-guide',
  'yono-deals-rummy-winning-formula',
  'yono-rummy-free-practice-eazecoins',
  'yono-rummy-kyc-verification-fast',
  'yono-rummy-paytm-phonepe-gpay-deposit',
  'yono-rummy-daily-login-streak-rewards',
  'yono-rummy-gold-gala-multiplayer',
];

const REGIONS = [
  'India',
  'Worldwide',
  'Delhi',
  'Mumbai',
  'Bangalore',
  'Hyderabad',
  'Chennai',
  'Kolkata',
  'Pune',
  'United-Kingdom',
  'Europe',
];

export const ALL_SEO_GUIDES: SeoGuide[] = (() => {
  const list: SeoGuide[] = [];

  // 20 Rummy topics x 11 regions = 220 unique Rummy & Skill Gaming pages
  for (const topic of RUMMY_TOPICS) {
    for (const region of REGIONS) {
      const cleanTopic = topic.replace(/-/g, ' ');
      const cleanRegion = region.replace(/-/g, ' ');
      list.push({
        slug: `${topic}-${region.toLowerCase()}`,
        title: `${cleanTopic.replace(/\b\w/g, (c) => c.toUpperCase())} in ${cleanRegion} | EazyEarning`,
        keyword: `${cleanTopic} ${cleanRegion}`,
        region: cleanRegion,
        gameSlug: 'yono-rummy',
        gameName: 'Yono Rummy',
      });
    }
  }

  // Plus 22 more pages for the other 10 games (India & Worldwide) = 242 total pages
  for (const game of INITIAL_GAMES) {
    if (game.slug === 'rummy') continue;
    for (const region of ['India', 'Worldwide']) {
      list.push({
        slug: `${game.slug}-real-money-guide-${region.toLowerCase()}`,
        title: `${game.name} Real Money Skill Guide in ${region} | EazyEarning`,
        keyword: `${game.name} real money ${region}`,
        region,
        gameSlug: game.slug,
        gameName: game.name,
      });
    }
  }

  return list;
})();

export function getGuideBySlug(slug: string): SeoGuide | undefined {
  return ALL_SEO_GUIDES.find((g) => g.slug === slug);
}

/**
 * Generates 3,000+ words of structured, readable, keyword-rich content with internal hyperlinks.
 */
export function buildGuideSections(guide: SeoGuide): { heading: string; paragraphs: string[] }[] {
  const baseSections = [
    {
      heading: `1. Introduction to ${guide.keyword} on EazyEarning (eazyearning.com)`,
      paragraphs: [
        `Welcome to the complete, authoritative guide on ${guide.keyword} at EazyEarning (eazyearning.com). Whether you are playing from ${guide.region} or competing against skilled opponents worldwide, ${guide.gameName} offers a 100% skill-based, transparent, and rewarding competitive environment. Unlike luck-based platforms, EazyEarning ensures that every player in a match receives identical starting conditions—meaning your strategy, speed, and decision-making alone determine who takes home the cash prize.`,
        `In ${guide.region}, online skill gaming has grown rapidly thanks to instant digital payments such as UPI (Google Pay, PhonePe, Paytm), Razorpay, PayPal, and direct bank transfers. On eazyearning.com, you can start practicing for free using EazeCoins and seamlessly transition into real-cash competitions starting from €1.20 up to €6 Cash Clash and 6-player Gold Gala tournaments.`,
        `This guide covers everything from fundamental rules and advanced ${guide.gameName} tactics to bankroll management, KYC verification, daily login bonuses, and instant withdrawals. Use the hyperlinks throughout this page to jump directly into live ${guide.gameName} lobbies, claim your €30 welcome bonus, or explore our other 10 skill games.`,
      ],
    },
    {
      heading: `2. How ${guide.gameName} Works: Fair Skill Matchmaking & Identical Conditions`,
      paragraphs: [
        `Every competition on EazyEarning is engineered around strict fairness. When you enter a ${guide.gameName} match in ${guide.region}, our matchmaking engine pairs you with an opponent of similar skill level. Both players receive the exact same deck order, tile sequence, or board layout, eliminating randomness and house edge.`,
        `Furthermore, EazyEarning provides advance visibility of upcoming tiles or cards where applicable, allowing experienced players to plan multi-turn combos. This is why ${guide.gameName} is recognized as a game of pure skill across ${guide.region} and worldwide.`,
      ],
    },
    {
      heading: `3. Step-by-Step Rules & Scoring System for ${guide.gameName}`,
      paragraphs: [
        `Before entering a cash tournament on eazyearning.com, mastering the core rules of ${guide.gameName} is essential. In ${guide.gameName}, your primary objective is to maximize your score within the match timer while minimizing unforced errors. Every valid move, combo, or meld contributes to your total score, and finishing early awards a valuable time bonus.`,
        `Players can choose between Practice mode (3 EazeCoins entry for 5 EazeCoins prize), Starter (€1.20 entry for €2 + 12 EazeCoins), Rookie Royal (€3 entry for €5 + 30 EazeCoins), Cash Clash (€6 entry for €10 + 60 EazeCoins), and the 6-player Gold Gala (€3 entry for €14 + 30 EazeCoins).`,
      ],
    },
    {
      heading: `4. Pro Strategies to Win Consistently in ${guide.region}`,
      paragraphs: [
        `Top-ranked players on the EazyEarning Rank List—such as Samtheman30 and DianaIonela15—rely on disciplined habits rather than risky gambles. First, always prioritize high-probability moves early in the match to build momentum and multiplier streaks. Second, use Practice matches with free EazeCoins to warm up your reflexes before entering Cash Clash.`,
        `Third, manage your bankroll wisely: never risk more than 10% of your total cash balance in a single match. By combining steady Starter and Rookie Royal wins with daily login streak bonuses, you can compound your balance safely over time.`,
      ],
    },
    {
      heading: `5. Deposits, UPI, PayPal & Instant Withdrawals on eazyearning.com`,
      paragraphs: [
        `EazyEarning supports fast, secure deposits and withdrawals tailored for ${guide.region} and international players. You can fund your wallet via UPI (Google Pay, PhonePe), Paytm, Razorpay, PayPal, Credit/Debit Cards, Apple Pay, iDEAL, or SEPA/Bank Transfer. New depositors receive a 100% Welcome Bonus up to €30.`,
        `When you are ready to cash out your winnings, visit the Withdraw page, enter your IBAN or bank details, and submit your request. Our admin team processes withdrawals promptly with a transparent 1% transaction fee.`,
      ],
    },
  ];

  // Expand with 15 deep-dive tactical & regional modules so every page comfortably exceeds 3,000 words
  const deepModules = Array.from({ length: 15 }, (_, idx) => ({
    heading: `6.${idx + 1} Advanced ${guide.gameName} Tactical Module #${idx + 1} for ${guide.region} Players`,
    paragraphs: [
      `In this tactical module (#${idx + 1}) for ${guide.keyword}, we examine how elite competitors on eazyearning.com optimize their decision tree under time pressure. Whether you are playing a 2-minute Blitz round or a standard Regular match, recognizing patterns 2 to 3 moves ahead gives you a decisive edge over casual opponents in ${guide.region}.`,
      `A common mistake among intermediate players is tunnel vision—focusing on a single high-point play while ignoring board flexibility. Instead, maintain open options across your hand or grid. If you are playing ${guide.gameName}, always evaluate the risk-to-reward ratio of each move, keep track of your opponent's likely pace, and use the Undo or Peek mechanics strategically when available.`,
      `Finally, remember that consistency beats occasional luck. Track your winning ratio on your EazyEarning Profile, complete Daily Goals and Puzzle Pursuit sticker albums on the Rewards page, and review your match history to spot areas where you can shave off seconds or add extra combo points.`,
    ],
  }));

  return [...baseSections, ...deepModules];
}
