import 'dart:ui';

import 'package:flame/components.dart';

/// Simple flat hypercasual skater: yellow disc + two dark wheels.
class PlayerComponent extends PositionComponent {
  PlayerComponent({
    required Vector2 position,
    this.radius = 22,
  }) : super(
          position: position,
          size: Vector2.all(radius * 2),
          anchor: Anchor.center,
        );

  final double radius;

  Vector2 velocity = Vector2.zero();

  /// Soft drag so the board doesn't feel icy forever.
  static const double friction = 3.2;

  /// Cap speed so tilt doesn't launch the player off-screen instantly.
  static const double maxSpeed = 520;

  static final Paint _bodyPaint = Paint()..color = const Color(0xFFF1C40F);
  static final Paint _rimPaint = Paint()
    ..color = const Color(0xFF2C3E50)
    ..style = PaintingStyle.stroke
    ..strokeWidth = 3;
  static final Paint _wheelPaint = Paint()..color = const Color(0xFF2C3E50);

  @override
  void render(Canvas canvas) {
    final center = Offset(size.x / 2, size.y / 2);
    canvas.drawCircle(center, radius, _bodyPaint);
    canvas.drawCircle(center, radius, _rimPaint);

    final wheelR = radius * 0.28;
    canvas.drawCircle(
      Offset(center.dx - radius * 0.55, center.dy + radius * 0.15),
      wheelR,
      _wheelPaint,
    );
    canvas.drawCircle(
      Offset(center.dx + radius * 0.55, center.dy + radius * 0.15),
      wheelR,
      _wheelPaint,
    );
  }

  void applyTilt(Vector2 acceleration, double dt) {
    velocity += acceleration * dt;
    if (velocity.length > maxSpeed) {
      velocity.normalize();
      velocity.scale(maxSpeed);
    }

    // Linear damping.
    final damp = (1 - friction * dt).clamp(0.0, 1.0);
    velocity.scale(damp);

    position += velocity * dt;
  }

  void clampToBoard(Vector2 boardSize) {
    final minX = radius;
    final maxX = boardSize.x - radius;
    final minY = radius;
    final maxY = boardSize.y - radius;

    if (position.x < minX) {
      position.x = minX;
      velocity.x = 0;
    } else if (position.x > maxX) {
      position.x = maxX;
      velocity.x = 0;
    }

    if (position.y < minY) {
      position.y = minY;
      velocity.y = 0;
    } else if (position.y > maxY) {
      position.y = maxY;
      velocity.y = 0;
    }
  }

  /// 0 = safe center, 1 = touching an edge.
  double edgeProximity(Vector2 boardSize, {double warnDistance = 56}) {
    final dLeft = position.x - radius;
    final dRight = boardSize.x - radius - position.x;
    final dTop = position.y - radius;
    final dBottom = boardSize.y - radius - position.y;
    final nearest = [dLeft, dRight, dTop, dBottom].reduce(
      (a, b) => a < b ? a : b,
    );
    if (nearest >= warnDistance) return 0;
    return (1 - (nearest / warnDistance)).clamp(0.0, 1.0);
  }

  bool isTouchingEdge(Vector2 boardSize, {double epsilon = 1.5}) {
    return position.x <= radius + epsilon ||
        position.x >= boardSize.x - radius - epsilon ||
        position.y <= radius + epsilon ||
        position.y >= boardSize.y - radius - epsilon;
  }
}
