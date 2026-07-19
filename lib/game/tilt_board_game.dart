import 'package:flame/events.dart';
import 'package:flame/game.dart';
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

import '../services/tilt_input_service.dart';
import 'components/edge_hazard_overlay.dart';
import 'components/player_component.dart';

/// Core Flame loop: tilt → move player → edge glow. Coins/energy come later.
class TiltBoardGame extends FlameGame with KeyboardEvents {
  TiltBoardGame({
    required this.tiltService,
  });

  final TiltInputService tiltService;

  late final PlayerComponent player;
  late final EdgeHazardOverlay edgeOverlay;

  /// Flat board color (hypercasual, no gradient).
  static const boardColor = Color(0xFF1ABC9C);

  /// Keyboard fallback for emulators / desktop debug (WASD / arrows).
  final Vector2 _debugTilt = Vector2.zero();
  static const double _debugAccel = 380;

  @override
  Color backgroundColor() => boardColor;

  @override
  Future<void> onLoad() async {
    await super.onLoad();

    player = PlayerComponent(position: size / 2);
    edgeOverlay = EdgeHazardOverlay();

    add(player);
    add(edgeOverlay);
  }

  @override
  void onGameResize(Vector2 size) {
    super.onGameResize(size);
    if (isLoaded) {
      player.clampToBoard(size);
    }
  }

  @override
  void update(double dt) {
    super.update(dt);

    final accel = Vector2(
      tiltService.tiltX + _debugTilt.x,
      tiltService.tiltY + _debugTilt.y,
    );

    player.applyTilt(accel, dt);
    player.clampToBoard(size);
    edgeOverlay.intensity = player.edgeProximity(size);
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
