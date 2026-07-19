import 'package:flutter/material.dart';

import '../models/game_over_reason.dart';
import '../models/level_data.dart';
import 'calibration_screen.dart';

class GameOverScreen extends StatelessWidget {
  const GameOverScreen({
    super.key,
    required this.level,
    required this.reason,
    required this.coinsCollected,
  });

  final LevelData level;
  final GameOverReason reason;
  final int coinsCollected;

  static const _bg = Color(0xFF7F1D1D);
  static const _accent = Color(0xFFF1C40F);

  void _goMenu(BuildContext context) {
    Navigator.of(context).popUntil((route) => route.isFirst);
  }

  void _retry(BuildContext context) {
    Navigator.of(context).pushReplacement(
      MaterialPageRoute<void>(
        builder: (_) => CalibrationScreen(levelNumber: level.number),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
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
                reason.arabicTitle,
                textAlign: TextAlign.center,
                style: Theme.of(context).textTheme.headlineMedium?.copyWith(
                      color: Colors.white,
                      fontWeight: FontWeight.w900,
                    ),
              ),
              const SizedBox(height: 12),
              Text(
                reason.arabicHint,
                textAlign: TextAlign.center,
                style: Theme.of(context).textTheme.titleMedium?.copyWith(
                      color: Colors.white.withValues(alpha: 0.88),
                      fontWeight: FontWeight.w600,
                      height: 1.4,
                    ),
              ),
              const SizedBox(height: 20),
              Text(
                'المرحلة ${level.number} · جمعت $coinsCollected / ${level.coinsRequired}',
                textAlign: TextAlign.center,
                style: Theme.of(context).textTheme.bodyLarge?.copyWith(
                      color: Colors.white70,
                      fontWeight: FontWeight.w600,
                    ),
              ),
              const Spacer(),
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
                  onPressed: () => _retry(context),
                  child: const Text('حاول مرة أخرى'),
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
