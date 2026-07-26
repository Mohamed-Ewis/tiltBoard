export type LevelData = {
  number: number;
  coinsRequired: number;
  coinsOnBoard: number;
  timerSeconds: number;
  enemyCount: number;
  speedMultiplier: number;
  enemySpeed: number;
};

function buildLevel(n: number): LevelData {
  const timerShrink = Math.min(40, (n - 1) * 8);
  const enemies = Math.min(8, Math.floor((n - 1) / 1) + (n >= 2 ? 1 : 0));
  return {
    number: n,
    coinsRequired: 100,
    coinsOnBoard: 100,
    timerSeconds: Math.max(60, 120 - timerShrink),
    enemyCount: n === 1 ? 1 : enemies,
    speedMultiplier: 1 + (n - 1) * 0.08,
    enemySpeed: 70 + (n - 1) * 18,
  };
}

const PRESET_COUNT = 12;
const LEVELS: LevelData[] = Array.from({ length: PRESET_COUNT }, (_, i) => buildLevel(i + 1));

export const LevelCatalog = {
  count: PRESET_COUNT,
  byNumber(n: number): LevelData {
    if (n <= PRESET_COUNT) return LEVELS[Math.max(0, n - 1)];
    return buildLevel(n);
  },
  hasNext(_n: number): boolean {
    return true; // endless progressive stages
  },
};
