import 'package:flutter/material.dart';

import 'calibration_screen.dart';

/// Landing screen — brand + Play. Arabic RTL.
class MainMenuScreen extends StatelessWidget {
  const MainMenuScreen({super.key});

  static const _bg = Color(0xFF0E7490);
  static const _accent = Color(0xFFF1C40F);
  static const _ink = Color(0xFF0F172A);

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: _bg,
      body: SafeArea(
        child: Stack(
          fit: StackFit.expand,
          children: [
            // Flat decorative strips (no gradients).
            Align(
              alignment: Alignment.topCenter,
              child: Container(height: 28, color: _accent),
            ),
            Align(
              alignment: Alignment.bottomCenter,
              child: Container(height: 28, color: const Color(0xFFE74C3C)),
            ),
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 28),
              child: Column(
                children: [
                  const Spacer(flex: 2),
                  Text(
                    'Tilt Board',
                    textAlign: TextAlign.center,
                    style: Theme.of(context).textTheme.displaySmall?.copyWith(
                          color: Colors.white,
                          fontWeight: FontWeight.w900,
                          letterSpacing: 1.2,
                          height: 1.05,
                        ),
                  ),
                  const SizedBox(height: 12),
                  Text(
                    'أمل جهازك واجمع الكوينز — تفادَ الحواف!',
                    textAlign: TextAlign.center,
                    style: Theme.of(context).textTheme.titleMedium?.copyWith(
                          color: Colors.white.withValues(alpha: 0.92),
                          fontWeight: FontWeight.w600,
                        ),
                  ),
                  const Spacer(flex: 2),
                  SizedBox(
                    width: double.infinity,
                    height: 56,
                    child: FilledButton(
                      style: FilledButton.styleFrom(
                        backgroundColor: _accent,
                        foregroundColor: _ink,
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(14),
                        ),
                        textStyle: const TextStyle(
                          fontSize: 22,
                          fontWeight: FontWeight.w800,
                        ),
                      ),
                      onPressed: () {
                        Navigator.of(context).push(
                          MaterialPageRoute<void>(
                            builder: (_) => const CalibrationScreen(),
                          ),
                        );
                      },
                      child: const Text('العب'),
                    ),
                  ),
                  const SizedBox(height: 48),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
