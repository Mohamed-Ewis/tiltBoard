import 'package:flame/game.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../game/tilt_board_game.dart';
import '../models/game_over_reason.dart';
import '../models/level_data.dart';
import '../models/tilt_baseline.dart';
import '../services/tilt_input_service.dart';
import '../widgets/coin_counter_hud.dart';
import '../widgets/energy_bar_hud.dart';
import '../widgets/timer_hud.dart';
import 'game_over_screen.dart';
import 'level_complete_screen.dart';

/// Hosts the Flame game + HUD (coins, energy, timer).
class GameScreen extends StatefulWidget {
  const GameScreen({
    super.key,
    required this.tiltService,
    required this.baseline,
    this.levelNumber = 1,
  });

  final TiltInputService tiltService;
  final TiltBaseline baseline;
  final int levelNumber;

  @override
  State<GameScreen> createState() => _GameScreenState();
}

class _GameScreenState extends State<GameScreen> {
  late final LevelData _level;
  late final TiltBoardGame _game;
  late final ValueNotifier<int> _coinsCollected;
  late final ValueNotifier<double> _energy;
  late final ValueNotifier<double> _timeLeft;
  bool _navigating = false;

  @override
  void initState() {
    super.initState();
    _level = LevelCatalog.byNumber(widget.levelNumber);
    _coinsCollected = ValueNotifier<int>(0);
    _energy = ValueNotifier<double>(1.0);
    _timeLeft = ValueNotifier<double>(_level.timerSeconds.toDouble());

    widget.tiltService.baseline = widget.baseline;
    widget.tiltService.start();

    _game = TiltBoardGame(
      tiltService: widget.tiltService,
      level: _level,
      onCoinsChanged: (n) => _coinsCollected.value = n,
      onEnergyChanged: (e) => _energy.value = e,
      onTimerChanged: (t) => _timeLeft.value = t,
      onLevelWon: _onLevelWon,
      onGameOver: _onGameOver,
    );

    SystemChrome.setEnabledSystemUIMode(SystemUiMode.immersiveSticky);
  }

  void _navigate(Widget page) {
    if (_navigating || !mounted) return;
    _navigating = true;

    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (!mounted) return;
      Navigator.of(context).pushReplacement(
        MaterialPageRoute<void>(builder: (_) => page),
      );
    });
  }

  void _onLevelWon() {
    _navigate(
      LevelCompleteScreen(
        level: _level,
        coinsCollected: _coinsCollected.value,
      ),
    );
  }

  void _onGameOver(GameOverReason reason) {
    _navigate(
      GameOverScreen(
        level: _level,
        reason: reason,
        coinsCollected: _coinsCollected.value,
      ),
    );
  }

  @override
  void dispose() {
    _coinsCollected.dispose();
    _energy.dispose();
    _timeLeft.dispose();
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
              child: Column(
                children: [
                  Row(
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
                      const SizedBox(width: 10),
                      ValueListenableBuilder<int>(
                        valueListenable: _coinsCollected,
                        builder: (context, collected, _) {
                          return CoinCounterHud(
                            collected: collected,
                            requiredCount: _level.coinsRequired,
                            levelNumber: _level.number,
                          );
                        },
                      ),
                      const Spacer(),
                      ValueListenableBuilder<double>(
                        valueListenable: _timeLeft,
                        builder: (context, t, _) => TimerHud(secondsLeft: t),
                      ),
                    ],
                  ),
                  const SizedBox(height: 10),
                  Align(
                    alignment: AlignmentDirectional.centerStart,
                    child: ValueListenableBuilder<double>(
                      valueListenable: _energy,
                      builder: (context, e, _) => EnergyBarHud(energy: e),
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
