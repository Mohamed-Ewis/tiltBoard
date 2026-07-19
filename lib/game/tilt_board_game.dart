import 'dart:math' as math;

import 'package:flame/events.dart';
import 'package:flame/game.dart';
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

import '../models/game_over_reason.dart';
import '../models/level_data.dart';
import '../services/tilt_input_service.dart';
import 'components/coin_component.dart';
import 'components/edge_hazard_overlay.dart';
import 'components/player_component.dart';

/// Core Flame loop: tilt, coins, energy, timer.
class TiltBoardGame extends FlameGame with KeyboardEvents {
  TiltBoardGame({
    required this.tiltService,
    required this.level,
    this.onCoinsChanged,
    this.onEnergyChanged,
    this.onTimerChanged,
    this.onLevelWon,
    this.onGameOver,
  });

  final TiltInputService tiltService;
  final LevelData level;
  final ValueChanged<int>? onCoinsChanged;
  final ValueChanged<double>? onEnergyChanged;
  final ValueChanged<double>? onTimerChanged;
  final VoidCallback? onLevelWon;
  final ValueChanged<GameOverReason>? onGameOver;

  late final PlayerComponent player;
  late final EdgeHazardOverlay edgeOverlay;

  final List<CoinComponent> _coins = [];
  int coinsCollected = 0;
  double energy = 1.0;
  late double timeLeft;

  bool _ended = false;
  bool _coinsSpawned = false;
  double _edgeHitCooldown = 0;

  static const double edgePenalty = 0.15;
  static const double edgeHitCooldownSeconds = 0.55;

  /// Flat board color (hypercasual, no gradient).
  static const boardColor = Color(0xFF1ABC9C);

  /// Keyboard fallback for emulators / desktop debug (WASD / arrows).
  final Vector2 _debugTilt = Vector2.zero();
  static const double _debugAccel = 380;

  final math.Random _rng = math.Random();

  @override
  Color backgroundColor() => boardColor;

  @override
  Future<void> onLoad() async {
    await super.onLoad();

    timeLeft = level.timerSeconds.toDouble();
    player = PlayerComponent(position: size / 2);
    edgeOverlay = EdgeHazardOverlay();

    add(player);
    add(edgeOverlay);
    _spawnCoinsIfReady();

    onEnergyChanged?.call(energy);
    onTimerChanged?.call(timeLeft);
  }

  @override
  void onGameResize(Vector2 size) {
    super.onGameResize(size);
    if (isLoaded) {
      player.clampToBoard(size);
      _spawnCoinsIfReady();
    }
  }

  void _spawnCoinsIfReady() {
    if (_coinsSpawned || size.x < 80 || size.y < 80) return;
    _coinsSpawned = true;

    const margin = 48.0;
    final playerClear = player.radius + 50;

    for (var i = 0; i < level.coinsOnBoard; i++) {
      Vector2? pos;
      for (var attempt = 0; attempt < 40; attempt++) {
        final candidate = Vector2(
          margin + _rng.nextDouble() * (size.x - margin * 2),
          margin + _rng.nextDouble() * (size.y - margin * 2),
        );
        if (candidate.distanceTo(player.position) < playerClear) continue;

        final tooClose = _coins.any(
          (c) => c.position.distanceTo(candidate) < 36,
        );
        if (tooClose) continue;

        pos = candidate;
        break;
      }
      pos ??= Vector2(
        margin + (i * 37) % (size.x - margin * 2),
        margin + (i * 53) % (size.y - margin * 2),
      );

      final coin = CoinComponent(position: pos);
      _coins.add(coin);
      add(coin);
    }
  }

  @override
  void update(double dt) {
    super.update(dt);
    if (_ended) return;

    final accel = Vector2(
      tiltService.tiltX + _debugTilt.x,
      tiltService.tiltY + _debugTilt.y,
    );

    player.applyTilt(accel, dt);
    player.clampToBoard(size);
    edgeOverlay.intensity = player.edgeProximity(size);

    _resolveCoinPickups();
    if (_ended) return;

    _tickTimer(dt);
    if (_ended) return;

    _resolveEdgeDamage(dt);
  }

  void _resolveCoinPickups() {
    final toRemove = <CoinComponent>[];
    for (final coin in _coins) {
      if (coin.overlapsPlayer(player.position, player.radius)) {
        toRemove.add(coin);
      }
    }
    if (toRemove.isEmpty) return;

    for (final coin in toRemove) {
      coin.removeFromParent();
      _coins.remove(coin);
      coinsCollected++;
    }
    onCoinsChanged?.call(coinsCollected);

    if (coinsCollected >= level.coinsRequired) {
      _finishWin();
    }
  }

  void _tickTimer(double dt) {
    timeLeft = (timeLeft - dt).clamp(0.0, level.timerSeconds.toDouble());
    onTimerChanged?.call(timeLeft);

    if (timeLeft <= 0) {
      // Time up without quota = lose (win already handled if quota met).
      if (coinsCollected < level.coinsRequired) {
        _finishLose(GameOverReason.time);
      }
    }
  }

  void _resolveEdgeDamage(double dt) {
    if (_edgeHitCooldown > 0) {
      _edgeHitCooldown -= dt;
    }

    final touching = player.isTouchingEdge(size);
    if (!touching || _edgeHitCooldown > 0) return;

    energy = (energy - edgePenalty).clamp(0.0, 1.0);
    _edgeHitCooldown = edgeHitCooldownSeconds;
    onEnergyChanged?.call(energy);

    if (energy <= 0) {
      _finishLose(GameOverReason.energy);
    }
  }

  void _finishWin() {
    if (_ended) return;
    _ended = true;
    pauseEngine();
    onLevelWon?.call();
  }

  void _finishLose(GameOverReason reason) {
    if (_ended) return;
    _ended = true;
    pauseEngine();
    onGameOver?.call(reason);
  }

  @override
  KeyEventResult onKeyEvent(
    KeyEvent event,
    Set<LogicalKeyboardKey> keysPressed,
  ) {
    _debugTilt.setZero();

    if (keysPressed.contains(LogicalKeyboardKey.arrowLeft) ||
        keysPressed.contains(LogicalKeyboardKey.keyA)) {
      _debugTilt.x -= _debugAccel;
    }
    if (keysPressed.contains(LogicalKeyboardKey.arrowRight) ||
        keysPressed.contains(LogicalKeyboardKey.keyD)) {
      _debugTilt.x += _debugAccel;
    }
    if (keysPressed.contains(LogicalKeyboardKey.arrowUp) ||
        keysPressed.contains(LogicalKeyboardKey.keyW)) {
      _debugTilt.y -= _debugAccel;
    }
    if (keysPressed.contains(LogicalKeyboardKey.arrowDown) ||
        keysPressed.contains(LogicalKeyboardKey.keyS)) {
      _debugTilt.y += _debugAccel;
    }

    return KeyEventResult.handled;
  }
}
