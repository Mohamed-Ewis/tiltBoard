import 'dart:ui';

import 'package:flame/components.dart';

/// Flat red edge strips that intensify when the player nears a border.
class EdgeHazardOverlay extends Component {
  EdgeHazardOverlay({this.bandWidth = 18});

  final double bandWidth;

  /// 0..1 driven by the game each frame.
  double intensity = 0;

  static const Color _danger = Color(0xFFE74C3C);

  @override
  void render(Canvas canvas) {
    final game = findGame();
    if (game == null || intensity <= 0.01) return;

    final size = game.size;
    final alpha = ((40 + intensity * 160) / 255).clamp(0.0, 0.86);
    final paint = Paint()..color = _danger.withValues(alpha: alpha);

    // Top / bottom / left / right bands — flat, no blur/shadow.
    canvas.drawRect(Rect.fromLTWH(0, 0, size.x, bandWidth), paint);
    canvas.drawRect(
      Rect.fromLTWH(0, size.y - bandWidth, size.x, bandWidth),
      paint,
    );
    canvas.drawRect(Rect.fromLTWH(0, 0, bandWidth, size.y), paint);
    canvas.drawRect(
      Rect.fromLTWH(size.x - bandWidth, 0, bandWidth, size.y),
      paint,
    );
  }
}
