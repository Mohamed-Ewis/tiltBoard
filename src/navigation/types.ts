import { TiltBaseline } from '../models/tiltBaseline';
import { GameOverReason } from '../models/gameOverReason';

export type RootStackParamList = {
  MainMenu: undefined;
  Shop: undefined;
  Calibration: { levelNumber: number };
  Game: {
    levelNumber: number;
    baseline: TiltBaseline;
  };
  LevelComplete: { levelNumber: number; coinsCollected: number };
  GameOver: {
    levelNumber: number;
    reason: GameOverReason;
    coinsCollected: number;
    canRevive: boolean;
  };
};
