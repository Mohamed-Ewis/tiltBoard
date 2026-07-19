/// Static level definition for the MVP (10 stages).
class LevelData {
  const LevelData({
    required this.number,
    required this.coinsRequired,
    required this.coinsOnBoard,
    this.timerSeconds = 30,
    this.hasObstacles = false,
  });

  final int number;

  /// Minimum coins the player must collect to clear the stage.
  final int coinsRequired;

  /// How many coin pickups are spawned (usually >= required).
  final int coinsOnBoard;

  /// Countdown seconds for the stage.
  final int timerSeconds;

  /// Moving obstacles from ~level 4–5 (later step).
  final bool hasObstacles;
}

/// Progressive MVP ladder: 5→8→12… with more coins on screen.
class LevelCatalog {
  LevelCatalog._();

  static const List<LevelData> levels = [
    LevelData(number: 1, coinsRequired: 5, coinsOnBoard: 8, timerSeconds: 30),
    LevelData(number: 2, coinsRequired: 8, coinsOnBoard: 12, timerSeconds: 28),
    LevelData(number: 3, coinsRequired: 12, coinsOnBoard: 16, timerSeconds: 26),
    LevelData(
      number: 4,
      coinsRequired: 14,
      coinsOnBoard: 18,
      timerSeconds: 24,
      hasObstacles: true,
    ),
    LevelData(
      number: 5,
      coinsRequired: 16,
      coinsOnBoard: 20,
      timerSeconds: 22,
      hasObstacles: true,
    ),
    LevelData(
      number: 6,
      coinsRequired: 18,
      coinsOnBoard: 22,
      timerSeconds: 20,
      hasObstacles: true,
    ),
    LevelData(
      number: 7,
      coinsRequired: 20,
      coinsOnBoard: 24,
      timerSeconds: 18,
      hasObstacles: true,
    ),
    LevelData(
      number: 8,
      coinsRequired: 22,
      coinsOnBoard: 26,
      timerSeconds: 16,
      hasObstacles: true,
    ),
    LevelData(
      number: 9,
      coinsRequired: 24,
      coinsOnBoard: 28,
      timerSeconds: 14,
      hasObstacles: true,
    ),
    LevelData(
      number: 10,
      coinsRequired: 28,
      coinsOnBoard: 32,
      timerSeconds: 12,
      hasObstacles: true,
    ),
  ];

  static LevelData byNumber(int number) {
    final i = (number - 1).clamp(0, levels.length - 1);
    return levels[i];
  }

  static bool hasNext(int number) => number < levels.length;
}
