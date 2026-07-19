export type LevelData = {
  number: number;
  coinsRequired: number;
  coinsOnBoard: number;
  timerSeconds: number;
  hasObstacles: boolean;
};

const LEVELS: LevelData[] = [
  { number: 1, coinsRequired: 5, coinsOnBoard: 8, timerSeconds: 30, hasObstacles: false },
  { number: 2, coinsRequired: 8, coinsOnBoard: 12, timerSeconds: 28, hasObstacles: false },
  { number: 3, coinsRequired: 12, coinsOnBoard: 16, timerSeconds: 26, hasObstacles: false },
  { number: 4, coinsRequired: 14, coinsOnBoard: 18, timerSeconds: 24, hasObstacles: true },
  { number: 5, coinsRequired: 16, coinsOnBoard: 20, timerSeconds: 22, hasObstacles: true },
  { number: 6, coinsRequired: 18, coinsOnBoard: 22, timerSeconds: 20, hasObstacles: true },
  { number: 7, coinsRequired: 20, coinsOnBoard: 24, timerSeconds: 18, hasObstacles: true },
  { number: 8, coinsRequired: 22, coinsOnBoard: 26, timerSeconds: 16, hasObstacles: true },
  { number: 9, coinsRequired: 24, coinsOnBoard: 28, timerSeconds: 14, hasObstacles: true },
  { number: 10, coinsRequired: 28, coinsOnBoard: 32, timerSeconds: 12, hasObstacles: true },
];

export const LevelCatalog = {
  count: LEVELS.length,
  byNumber(n: number): LevelData {
    const i = Math.max(0, Math.min(LEVELS.length - 1, n - 1));
    return LEVELS[i];
  },
  hasNext(n: number): boolean {
    return n < LEVELS.length;
  },
};
