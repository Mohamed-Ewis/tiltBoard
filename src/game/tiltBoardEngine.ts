import {
  COIN_RADIUS,
  DEBUG_ACCEL,
  EDGE_COOLDOWN,
  EDGE_EPS,
  EDGE_PENALTY,
  EDGE_WARN,
  FRICTION,
  MAX_SPEED,
  PLAYER_RADIUS,
} from './constants';
import { LevelData } from '../models/levelData';
import { GameOverReason } from '../models/gameOverReason';

export type Vec = { x: number; y: number };

export type Coin = { id: number; x: number; y: number };

export type GameHud = {
  coinsCollected: number;
  coinsRequired: number;
  timeLeft: number;
  energy: number;
  edgeIntensity: number;
  levelNumber: number;
};

export type GameEnd =
  | { type: 'win' }
  | { type: 'lose'; reason: GameOverReason };

type DebugKeys = {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
};

export class TiltBoardEngine {
  level: LevelData;
  width = 0;
  height = 0;

  player: Vec = { x: 0, y: 0 };
  velocity: Vec = { x: 0, y: 0 };
  coins: Coin[] = [];

  coinsCollected = 0;
  timeLeft = 0;
  energy = 1;
  edgeIntensity = 0;

  tiltX = 0;
  tiltY = 0;
  debug: DebugKeys = { left: false, right: false, up: false, down: false };

  private coinsSpawned = false;
  private edgeCooldown = 0;
  private ended = false;
  private nextCoinId = 1;
  private onEnd: ((end: GameEnd) => void) | null = null;

  constructor(level: LevelData) {
    this.level = level;
    this.timeLeft = level.timerSeconds;
  }

  setOnEnd(fn: (end: GameEnd) => void) {
    this.onEnd = fn;
  }

  setSize(w: number, h: number) {
    this.width = w;
    this.height = h;
    if (!this.player.x && !this.player.y) {
      this.player = { x: w / 2, y: h / 2 };
    }
    this.trySpawnCoins();
  }

  setTilt(x: number, y: number) {
    this.tiltX = x;
    this.tiltY = y;
  }

  setDebugKey(key: keyof DebugKeys, pressed: boolean) {
    this.debug[key] = pressed;
  }

  hud(): GameHud {
    return {
      coinsCollected: this.coinsCollected,
      coinsRequired: this.level.coinsRequired,
      timeLeft: this.timeLeft,
      energy: this.energy,
      edgeIntensity: this.edgeIntensity,
      levelNumber: this.level.number,
    };
  }

  update(dt: number) {
    if (this.ended || this.width < 80 || this.height < 80) return;

    let ax = this.tiltX;
    let ay = this.tiltY;
    if (this.debug.left) ax -= DEBUG_ACCEL;
    if (this.debug.right) ax += DEBUG_ACCEL;
    if (this.debug.up) ay -= DEBUG_ACCEL;
    if (this.debug.down) ay += DEBUG_ACCEL;

    this.velocity.x += ax * dt;
    this.velocity.y += ay * dt;

    const speed = Math.hypot(this.velocity.x, this.velocity.y);
    if (speed > MAX_SPEED) {
      const s = MAX_SPEED / speed;
      this.velocity.x *= s;
      this.velocity.y *= s;
    }

    const damp = Math.max(0, Math.min(1, 1 - FRICTION * dt));
    this.velocity.x *= damp;
    this.velocity.y *= damp;

    this.player.x += this.velocity.x * dt;
    this.player.y += this.velocity.y * dt;
    this.clampPlayer();

    this.edgeIntensity = this.computeEdgeProximity();
    this.edgeCooldown = Math.max(0, this.edgeCooldown - dt);
    if (this.isTouchingEdge() && this.edgeCooldown <= 0) {
      this.energy = Math.max(0, Math.min(1, this.energy - EDGE_PENALTY));
      this.edgeCooldown = EDGE_COOLDOWN;
      if (this.energy <= 0) {
        this.finish({ type: 'lose', reason: 'energy' });
        return;
      }
    }

    this.collectCoins();
    if (this.coinsCollected >= this.level.coinsRequired) {
      this.finish({ type: 'win' });
      return;
    }

    this.timeLeft = Math.max(0, Math.min(this.level.timerSeconds, this.timeLeft - dt));
    if (this.timeLeft <= 0 && this.coinsCollected < this.level.coinsRequired) {
      this.finish({ type: 'lose', reason: 'time' });
    }
  }

  private finish(end: GameEnd) {
    if (this.ended) return;
    this.ended = true;
    this.onEnd?.(end);
  }

  private clampPlayer() {
    const min = PLAYER_RADIUS;
    const maxX = this.width - PLAYER_RADIUS;
    const maxY = this.height - PLAYER_RADIUS;
    if (this.player.x < min) {
      this.player.x = min;
      this.velocity.x = 0;
    } else if (this.player.x > maxX) {
      this.player.x = maxX;
      this.velocity.x = 0;
    }
    if (this.player.y < min) {
      this.player.y = min;
      this.velocity.y = 0;
    } else if (this.player.y > maxY) {
      this.player.y = maxY;
      this.velocity.y = 0;
    }
  }

  private isTouchingEdge(): boolean {
    const { x, y } = this.player;
    const min = PLAYER_RADIUS;
    const maxX = this.width - PLAYER_RADIUS;
    const maxY = this.height - PLAYER_RADIUS;
    return (
      x - min <= EDGE_EPS ||
      maxX - x <= EDGE_EPS ||
      y - min <= EDGE_EPS ||
      maxY - y <= EDGE_EPS
    );
  }

  private computeEdgeProximity(): number {
    const { x, y } = this.player;
    const min = PLAYER_RADIUS;
    const maxX = this.width - PLAYER_RADIUS;
    const maxY = this.height - PLAYER_RADIUS;
    const nearest = Math.min(x - min, maxX - x, y - min, maxY - y);
    if (nearest >= EDGE_WARN) return 0;
    return 1 - nearest / EDGE_WARN;
  }

  private collectCoins() {
    const reach = COIN_RADIUS + PLAYER_RADIUS;
    const kept: Coin[] = [];
    for (const c of this.coins) {
      if (Math.hypot(c.x - this.player.x, c.y - this.player.y) <= reach) {
        this.coinsCollected += 1;
      } else {
        kept.push(c);
      }
    }
    this.coins = kept;
  }

  private trySpawnCoins() {
    if (this.coinsSpawned || this.width < 80 || this.height < 80) return;
    this.coinsSpawned = true;
    const margin = 48;
    const playerClear = PLAYER_RADIUS + 50;
    const coins: Coin[] = [];

    for (let i = 0; i < this.level.coinsOnBoard; i++) {
      let placed: Coin | null = null;
      for (let attempt = 0; attempt < 40; attempt++) {
        const x = margin + Math.random() * (this.width - 2 * margin);
        const y = margin + Math.random() * (this.height - 2 * margin);
        if (Math.hypot(x - this.player.x, y - this.player.y) < playerClear) continue;
        if (coins.some((c) => Math.hypot(c.x - x, c.y - y) < 36)) continue;
        placed = { id: this.nextCoinId++, x, y };
        break;
      }
      if (!placed) {
        const spanX = Math.max(1, this.width - 2 * margin);
        const spanY = Math.max(1, this.height - 2 * margin);
        placed = {
          id: this.nextCoinId++,
          x: margin + ((i * 37) % spanX),
          y: margin + ((i * 53) % spanY),
        };
      }
      coins.push(placed);
    }
    this.coins = coins;
  }
}
