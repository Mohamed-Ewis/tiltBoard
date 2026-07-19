import 'package:flutter/material.dart';

import '../models/level_data.dart';
import 'calibration_screen.dart';

/// Shown when the player reaches the coin quota for a stage.
class LevelCompleteScreen extends StatelessWidget {
  const LevelCompleteScreen({
    super.key,
    required this.level,
    required this.coinsCollected,
  });

  final LevelData level;
  final int coinsCollected;

  static const _bg = Color(0xFF14532D);
  static const _accent = Color(0xFFF1C40F);

  void _goMenu(BuildContext context) {
    Navigator.of(context).popUntil((route) => route.isFirst);
  }

  void _replay(BuildContext context) {
    Navigator.of(context).pushReplacement(
      MaterialPageRoute<void>(
        builder: (_) => CalibrationScreen(levelNumber: level.number),
      ),
    );
  }

  void _next(BuildContext context) {
    final next = level.number + 1;
    Navigator.of(context).pushReplacement(
      MaterialPageRoute<void>(
        builder: (_) => CalibrationScreen(levelNumber: next),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final hasNext = LevelCatalog.hasNext(level.number);

    return Scaffold(
      backgroundColor: _bg,
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(28),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              const Spacer(),
              Text(
                'أكملت المرحلة ${level.number}!',
                textAlign: TextAlign.center,
                style: Theme.of(context).textTheme.headlineMedium?.copyWith(
                      color: Colors.white,
                      fontWeight: FontWeight.w900,
                    ),
              ),
              const SizedBox(height: 16),
              Text(
                'جمعت $coinsCollected كوينز (المطلوب ${level.coinsRequired})',
                textAlign: TextAlign.center,
                style: Theme.of(context).textTheme.titleMedium?.copyWith(
                      color: Colors.white.withValues(alpha: 0.9),
                      fontWeight: FontWeight.w600,
                    ),
              ),
              const Spacer(),
              if (hasNext) ...[
                SizedBox(
                  height: 54,
                  child: FilledButton(
                    style: FilledButton.styleFrom(
                      backgroundColor: _accent,
                      foregroundColor: const Color(0xFF0F172A),
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(14),
                      ),
                      textStyle: const TextStyle(
                        fontSize: 18,
                        fontWeight: FontWeight.w800,
                      ),
                    ),
                    onPressed: () => _next(context),
                    child: Text('المرحلة ${level.number + 1}'),
                  ),
                ),
                const SizedBox(height: 12),
              ],
              SizedBox(
                height: 54,
                child: OutlinedButton(
                  style: OutlinedButton.styleFrom(
                    foregroundColor: Colors.white,
                    side: const BorderSide(color: Colors.white70, width: 2),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(14),
                    ),
                    textStyle: const TextStyle(
                      fontSize: 18,
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                  onPressed: () => _replay(context),
                  child: const Text('إعادة المرحلة'),
                ),
              ),
              const SizedBox(height: 12),
              TextButton(
                onPressed: () => _goMenu(context),
                child: const Text(
                  'القائمة الرئيسية',
                  style: TextStyle(color: Colors.white70, fontSize: 16),
                ),
              ),
              const SizedBox(height: 8),
            ],
          ),
        ),
      ),
    );
  }
}
