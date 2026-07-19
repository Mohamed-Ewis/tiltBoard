import { TiltBaseline } from '../models/tiltBaseline';
import { GameOverReason } from '../models/gameOverReason';

export type RootStackParamList = {
  MainMenu: undefined;
  Calibration: { levelNumber: number };
  Game: {
    levelNumber: number;
    baseline: TiltBaseline;
  };
  LevelComplete: { levelNumber: number };
  GameOver: { levelNumber: number; reason: GameOverReason };
};
