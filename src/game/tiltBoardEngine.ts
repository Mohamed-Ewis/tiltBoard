import {
  COIN_RADIUS,
  EDGE_COOLDOWN,
  EDGE_EPS,
  EDGE_PENALTY,
  EDGE_WARN,
  ENEMY_PENALTY,
  ENEMY_RADIUS,
  FRICTION,
  PLAYER_RADIUS,
  SHIELD_DURATION,
  STUN_DURATION,
  BASE_MAX_SPEED,
} from './constants';
import { LevelData } from '../models/levelData';
import { GameOverReason } from '../models/gameOverReason';

export type Vec = { x: number; y: number };

export type Coin = { id: number; x: number; y: number; w: number; h: number };

export type Enemy = {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
};

export type GameHud = {
  coinsCollected: number;
  coinsRequired: number;
  timeLeft: number;
  energy: number;
  edgeIntensity: number;
  levelNumber: number;
  invincible: boolean;
  stunned: boolean;
  shieldActive: boolean;
  blinkVisible: boolean;
};

export type GameEnd =
  | { type: 'win'; coinsCollected: number }
  | { type: 'lose'; reason: GameOverReason; coinsCollected: number };

function aabb(
  ax: number,
  ay: number,
  aw: number,
  ah: number,
  bx: number,
  by: number,
  bw: number,
  bh: number,
): boolean {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

export class TiltBoardEngine {
  level: LevelData;
  width = 0;
  height = 0;

  player: Vec = { x: 0, y: 0 };
  velocity: Vec = { x: 0, y: 0 };
  coins: Coin[] = [];
  enemies: Enemy[] = [];

  coinsCollected = 0;
  timeLeft = 0;
  energy = 1;
  edgeIntensity = 0;

  tiltX = 0;
  tiltY = 0;

  invincibleLeft = 0;
  stunLeft = 0;
  shieldLeft = 0;
  blinkPhase = 0;

  private coinsSpawned = false;
  private enemiesSpawned = false;
  private ended = false;
  private nextCoinId = 1;
  private nextEnemyId = 1;
  private onEnd: ((end: GameEnd) => void) | null = null;
  private maxSpeed = BASE_MAX_SPEED;

  constructor(level: LevelData) {
    this.level = level;
    this.timeLeft = level.timerSeconds;
    this.maxSpeed = BASE_MAX_SPEED * level.speedMultiplier;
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
    this.trySpawnEnemies();
  }

  setTilt(x: number, y: number) {
    this.tiltX = x;
    this.tiltY = y;
  }

  activateShield() {
    this.shieldLeft = SHIELD_DURATION;
  }

  /** Revive once: restore energy & brief invincibility, keep coins/time. */
  revive() {
    this.ended = false;
    this.energy = 0.5;
    this.invincibleLeft = EDGE_COOLDOWN * 1.5;
    this.stunLeft = 0;
  }

  hud(): GameHud {
    const invincible = this.invincibleLeft > 0;
    return {
      coinsCollected: this.coinsCollected,
      coinsRequired: this.level.coinsRequired,
      timeLeft: this.timeLeft,
      energy: this.energy,
      edgeIntensity: this.edgeIntensity,
      levelNumber: this.level.number,
      invincible,
      stunned: this.stunLeft > 0,
      shieldActive: this.shieldLeft > 0,
      blinkVisible: !invincible || Math.floor(this.blinkPhase * 8) % 2 === 0,
    };
  }

  update(dt: number) {
    if (this.ended || this.width < 80 || this.height < 80) return;

    this.invincibleLeft = Math.max(0, this.invincibleLeft - dt);
    this.stunLeft = Math.max(0, this.stunLeft - dt);
    this.shieldLeft = Math.max(0, this.shieldLeft - dt);
    if (this.invincibleLeft > 0) this.blinkPhase += dt;

    const stunned = this.stunLeft > 0;
    const ax = stunned ? 0 : this.tiltX;
    const ay = stunned ? 0 : this.tiltY;

    this.velocity.x += ax * dt;
    this.velocity.y += ay * dt;

    const speed = Math.hypot(this.velocity.x, this.velocity.y);
    if (speed > this.maxSpeed) {
      const s = this.maxSpeed / speed;
      this.velocity.x *= s;
      this.velocity.y *= s;
    }

    const damp = Math.max(0, Math.min(1, 1 - FRICTION * dt));
    this.velocity.x *= damp;
    this.velocity.y *= damp;

    this.player.x += this.velocity.x * dt;
    this.player.y += this.velocity.y * dt;
    this.clampPlayer();

    this.updateEnemies(dt);

    this.edgeIntensity = this.computeEdgeProximity();
    if (this.isTouchingEdge() && this.invincibleLeft <= 0) {
      const penalty =
        this.shieldLeft > 0 ? EDGE_PENALTY * 0.5 : EDGE_PENALTY;
      this.applyDamage(penalty);
      if (this.ended) return;
    }

    this.checkEnemyHits();
    if (this.ended) return;

    this.collectCoins();
    if (this.coinsCollected >= this.level.coinsRequired) {
      this.finish({ type: 'win', coinsCollected: this.coinsCollected });
      return;
    }

    this.timeLeft = Math.max(0, this.timeLeft - dt);
    if (this.timeLeft <= 0 && this.coinsCollected < this.level.coinsRequired) {
      this.finish({ type: 'lose', reason: 'time', coinsCollected: this.coinsCollected });
    }
  }

  private applyDamage(amount: number) {
    this.energy = Math.max(0, Math.min(1, this.energy - amount));
    this.invincibleLeft = EDGE_COOLDOWN;
    this.blinkPhase = 0;
    if (this.energy <= 0) {
      this.finish({ type: 'lose', reason: 'energy', coinsCollected: this.coinsCollected });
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

  private playerBox() {
    const s = PLAYER_RADIUS * 2;
    return {
      x: this.player.x - PLAYER_RADIUS,
      y: this.player.y - PLAYER_RADIUS,
      w: s,
      h: s,
    };
  }

  private collectCoins() {
    const p = this.playerBox();
    const kept: Coin[] = [];
    for (const c of this.coins) {
      if (aabb(p.x, p.y, p.w, p.h, c.x - c.w / 2, c.y - c.h / 2, c.w, c.h)) {
        this.coinsCollected += 1;
      } else {
        kept.push(c);
      }
    }
    this.coins = kept;
  }

  private checkEnemyHits() {
    if (this.invincibleLeft > 0) return;
    const p = this.playerBox();
    for (const e of this.enemies) {
      if (aabb(p.x, p.y, p.w, p.h, e.x - e.w / 2, e.y - e.h / 2, e.w, e.h)) {
        this.applyDamage(ENEMY_PENALTY);
        this.stunLeft = STUN_DURATION;
        this.velocity.x *= 0.2;
        this.velocity.y *= 0.2;
        return;
      }
    }
  }

  private updateEnemies(dt: number) {
    for (const e of this.enemies) {
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      const half = e.w / 2;
      if (e.x < half || e.x > this.width - half) {
        e.vx *= -1;
        e.x = Math.max(half, Math.min(this.width - half, e.x));
      }
      if (e.y < half || e.y > this.height - half) {
        e.vy *= -1;
        e.y = Math.max(half, Math.min(this.height - half, e.y));
      }
    }
  }

  private trySpawnCoins() {
    if (this.coinsSpawned || this.width < 80 || this.height < 80) return;
    this.coinsSpawned = true;
    const margin = 40;
    const playerClear = PLAYER_RADIUS + 60;
    const coins: Coin[] = [];
    const size = COIN_RADIUS * 2;

    for (let i = 0; i < this.level.coinsOnBoard; i++) {
      let placed: Coin | null = null;
      for (let attempt = 0; attempt < 50; attempt++) {
        const x = margin + Math.random() * (this.width - 2 * margin);
        const y = margin + Math.random() * (this.height - 2 * margin);
        if (Math.hypot(x - this.player.x, y - this.player.y) < playerClear) continue;
        if (coins.some((c) => Math.hypot(c.x - x, c.y - y) < 22)) continue;
        placed = { id: this.nextCoinId++, x, y, w: size, h: size };
        break;
      }
      if (!placed) {
        const spanX = Math.max(1, this.width - 2 * margin);
        const spanY = Math.max(1, this.height - 2 * margin);
        placed = {
          id: this.nextCoinId++,
          x: margin + ((i * 47) % spanX),
          y: margin + ((i * 71) % spanY),
          w: size,
          h: size,
        };
      }
      coins.push(placed);
    }
    this.coins = coins;
  }

  private trySpawnEnemies() {
    if (this.enemiesSpawned || this.width < 80 || this.height < 80) return;
    this.enemiesSpawned = true;
    const count = this.level.enemyCount;
    const enemies: Enemy[] = [];
    const size = ENEMY_RADIUS * 2;
    const speed = this.level.enemySpeed;

    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / Math.max(1, count) + Math.random();
      const dist = 120 + Math.random() * 80;
      let x = this.player.x + Math.cos(angle) * dist;
      let y = this.player.y + Math.sin(angle) * dist;
      x = Math.max(size, Math.min(this.width - size, x));
      y = Math.max(size, Math.min(this.height - size, y));
      const dir = Math.random() * Math.PI * 2;
      enemies.push({
        id: this.nextEnemyId++,
        x,
        y,
        vx: Math.cos(dir) * speed,
        vy: Math.sin(dir) * speed,
        w: size,
        h: size,
      });
    }
    this.enemies = enemies;
  }
}
