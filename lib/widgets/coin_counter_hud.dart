import 'package:flutter/material.dart';

/// HUD chip: collected / required coins for the current stage.
class CoinCounterHud extends StatelessWidget {
  const CoinCounterHud({
    super.key,
    required this.collected,
    required this.requiredCount,
    required this.levelNumber,
  });

  final int collected;
  final int requiredCount;
  final int levelNumber;

  @override
  Widget build(BuildContext context) {
    final done = collected >= requiredCount;
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
      decoration: BoxDecoration(
        color: const Color(0xFF0F172A).withValues(alpha: 0.7),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(
          color: done ? const Color(0xFF2ECC71) : const Color(0xFFF39C12),
          width: 2,
        ),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Text(
            'م$levelNumber',
            style: const TextStyle(
              color: Colors.white70,
              fontWeight: FontWeight.w700,
              fontSize: 13,
            ),
          ),
          const SizedBox(width: 10),
          const Icon(Icons.circle, color: Color(0xFFF39C12), size: 14),
          const SizedBox(width: 6),
          Text(
            '$collected / $requiredCount',
            style: TextStyle(
              color: done ? const Color(0xFF2ECC71) : Colors.white,
              fontWeight: FontWeight.w800,
              fontSize: 16,
            ),
          ),
        ],
      ),
    );
  }
}
