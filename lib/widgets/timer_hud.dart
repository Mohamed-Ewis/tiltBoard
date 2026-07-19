import 'package:flutter/material.dart';

/// Countdown chip for the stage timer.
class TimerHud extends StatelessWidget {
  const TimerHud({super.key, required this.secondsLeft});

  final double secondsLeft;

  @override
  Widget build(BuildContext context) {
    final urgent = secondsLeft <= 5;
    final display = secondsLeft.ceil().clamp(0, 999);

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
      decoration: BoxDecoration(
        color: const Color(0xFF0F172A).withValues(alpha: 0.7),
        borderRadius: BorderRadius.circular(10),
        border: Border.all(
          color: urgent ? const Color(0xFFE74C3C) : Colors.white24,
          width: 2,
        ),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(
            Icons.timer_outlined,
            size: 16,
            color: urgent ? const Color(0xFFE74C3C) : Colors.white70,
          ),
          const SizedBox(width: 6),
          Text(
            '$display',
            style: TextStyle(
              color: urgent ? const Color(0xFFE74C3C) : Colors.white,
              fontWeight: FontWeight.w800,
              fontSize: 16,
              fontFeatures: const [FontFeature.tabularFigures()],
            ),
          ),
        ],
      ),
    );
  }
}
