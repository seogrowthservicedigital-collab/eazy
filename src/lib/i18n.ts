import { Language } from './types';

export type ExtendedLanguage = Language | 'HI';

export const TRANSLATIONS: Record<
  ExtendedLanguage,
  {
    winCashPrizes: string;
    addMoney: string;
    games: string;
    rewards: string;
    results: string;
    playFreeNow: string;
    rankList: string;
    skillGames: string;
    howToEarn: string;
    faq: string;
    play: string;
  }
> = {
  EN: {
    winCashPrizes: 'Win Cash Prizes',
    addMoney: 'Add money',
    games: 'Games',
    rewards: 'Rewards',
    results: 'Results',
    playFreeNow: 'Play Free Now',
    rankList: 'Rank List',
    skillGames: 'Skill Games',
    howToEarn: 'How to earn cash playing games on EazyEarning',
    faq: 'Frequently Asked Questions',
    play: 'Play',
  },
  HI: {
    winCashPrizes: 'असली नकद पुरस्कार जीतें',
    addMoney: 'पैसे जोड़ें',
    games: 'गेम्स',
    rewards: 'इनाम',
    results: 'परिणाम',
    playFreeNow: 'मुफ्त खेलें',
    rankList: 'रैंक लिस्ट',
    skillGames: 'स्किल गेम्स',
    howToEarn: 'EazyEarning पर गेम खेलकर पैसे कैसे कमाएं',
    faq: 'अक्सर पूछे जाने वाले प्रश्न',
    play: 'खेलें',
  },
  FR: {
    winCashPrizes: 'Gagnez des Prix en Argent',
    addMoney: 'Ajouter',
    games: 'Jeux',
    rewards: 'Récompenses',
    results: 'Résultats',
    playFreeNow: 'Jouer Gratuitement',
    rankList: 'Classement',
    skillGames: 'Jeux d’Adresse',
    howToEarn: 'Comment gagner de l’argent sur EazyEarning',
    faq: 'Questions Fréquentes',
    play: 'Jouer',
  },
  ES: {
    winCashPrizes: 'Gana Premios en Efectivo',
    addMoney: 'Añadir dinero',
    games: 'Juegos',
    rewards: 'Recompensas',
    results: 'Resultados',
    playFreeNow: 'Jugar Gratis',
    rankList: 'Clasificación',
    skillGames: 'Juegos de Habilidad',
    howToEarn: 'Cómo ganar dinero jugando en EazyEarning',
    faq: 'Preguntas Frecuentes',
    play: 'Jugar',
  },
  NL: {
    winCashPrizes: 'Win Geldprijzen',
    addMoney: 'Geld toevoegen',
    games: 'Spellen',
    rewards: 'Beloningen',
    results: 'Resultaten',
    playFreeNow: 'Speel Gratis',
    rankList: 'Ranglijst',
    skillGames: 'Behendigheidsspellen',
    howToEarn: 'Hoe geld verdienen op EazyEarning',
    faq: 'Veelgestelde Vragen',
    play: 'Speel',
  },
  DE: {
    winCashPrizes: 'Geldpreise Gewinnen',
    addMoney: 'Einzahlen',
    games: 'Spiele',
    rewards: 'Belohnungen',
    results: 'Ergebnisse',
    playFreeNow: 'Kostenlos Spielen',
    rankList: 'Rangliste',
    skillGames: 'Geschicklichkeitsspiele',
    howToEarn: 'Wie man auf EazyEarning Geld verdient',
    faq: 'Häufig Gestellte Fragen',
    play: 'Spielen',
  },
};
