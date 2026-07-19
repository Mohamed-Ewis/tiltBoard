import 'dart:ui';

import 'package:flame/components.dart';

/// Flat gold coin pickup (hypercasual disc + inner ring).
class CoinComponent extends PositionComponent {
  CoinComponent({
    required Vector2 position,
    this.radius = 14,
  }) : super(
          position: position,
          size: Vector2.all(radius * 2),
          anchor: Anchor.center,
        );

  final double radius;

  static final Paint _fill = Paint()..color = const Color(0xFFF39C12);
  static final Paint _core = Paint()..color = const Color(0xFFF1C40F);
  static final Paint _ring = Paint()
    ..color = const Color(0xFFD35400)
    ..style = PaintingStyle.stroke
    ..strokeWidth = 2.5;

  @override
  void render(Canvas canvas) {
    final c = Offset(size.x / 2, size.y / 2);
    canvas.drawCircle(c, radius, _fill);
    canvas.drawCircle(c, radius * 0.55, _core);
    canvas.drawCircle(c, radius, _ring);
  }

  bool overlapsPlayer(Vector2 playerCenter, double playerRadius) {
    return position.distanceTo(playerCenter) <= radius + playerRadius;
  }
}
