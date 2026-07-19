import 'package:flame/game.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../game/tilt_board_game.dart';
import '../models/tilt_baseline.dart';
import '../services/tilt_input_service.dart';

/// Hosts the Flame game + minimal debug HUD for this first playable slice.
class GameScreen extends StatefulWidget {
  const GameScreen({
    super.key,
    required this.tiltService,
    required this.baseline,
  });

  final TiltInputService tiltService;
  final TiltBaseline baseline;

  @override
  State<GameScreen> createState() => _GameScreenState();
}

class _GameScreenState extends State<GameScreen> {
  late final TiltBoardGame _game;

  @override
  void initState() {
    super.initState();
    widget.tiltService.baseline = widget.baseline;
    widget.tiltService.start();
    _game = TiltBoardGame(tiltService: widget.tiltService);

    SystemChrome.setEnabledSystemUIMode(SystemUiMode.immersiveSticky);
  }

  @override
  void dispose() {
    widget.tiltService.dispose();
    SystemChrome.setEnabledSystemUIMode(SystemUiMode.edgeToEdge);
    super.dispose();
  }

  void _exitToMenu() {
    Navigator.of(context).popUntil((route) => route.isFirst);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Stack(
        fit: StackFit.expand,
        children: [
          GameWidget(game: _game),
          SafeArea(
            child: Padding(
              padding: const EdgeInsets.all(12),
              child: Row(
                children: [
                  Material(
                    color: const Color(0xFF0F172A).withValues(alpha: 0.55),
                    borderRadius: BorderRadius.circular(10),
                    child: IconButton(
                      tooltip: 'خروج',
                      onPressed: _exitToMenu,
                      icon: const Icon(Icons.close, color: Colors.white),
                    ),
                  ),
                  const Spacer(),
                  Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 12,
                      vertical: 8,
                    ),
                    decoration: BoxDecoration(
                      color: const Color(0xFF0F172A).withValues(alpha: 0.55),
                      borderRadius: BorderRadius.circular(10),
                    ),
                    child: const Text(
                      'أمل الجهاز · WASD للتجربة',
                      style: TextStyle(
                        color: Colors.white,
                        fontWeight: FontWeight.w600,
                        fontSize: 13,
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}
