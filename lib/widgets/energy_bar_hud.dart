import 'package:flutter/material.dart';

/// Flat energy bar — drains in 15% steps on edge hits.
class EnergyBarHud extends StatelessWidget {
  const EnergyBarHud({super.key, required this.energy});

  /// 0.0 – 1.0
  final double energy;

  @override
  Widget build(BuildContext context) {
    final low = energy <= 0.3;
    final fill = low ? const Color(0xFFE74C3C) : const Color(0xFF2ECC71);

    return Container(
      width: 120,
      height: 18,
      decoration: BoxDecoration(
        color: const Color(0xFF0F172A).withValues(alpha: 0.7),
        borderRadius: BorderRadius.circular(6),
        border: Border.all(color: Colors.white24, width: 2),
      ),
      clipBehavior: Clip.hardEdge,
      child: Align(
        alignment: AlignmentDirectional.centerStart,
        child: FractionallySizedBox(
          widthFactor: energy.clamp(0.0, 1.0),
          heightFactor: 1,
          child: ColoredBox(color: fill),
        ),
      ),
    );
  }
}
