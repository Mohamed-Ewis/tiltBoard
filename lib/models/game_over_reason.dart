/// Why the run ended in a loss.
enum GameOverReason {
  energy,
  time,
}

extension GameOverReasonLabel on GameOverReason {
  String get arabicTitle => switch (this) {
        GameOverReason.energy => 'نفدت الطاقة!',
        GameOverReason.time => 'انتهى الوقت!',
      };

  String get arabicHint => switch (this) {
        GameOverReason.energy => 'تفادَ الحواف — كل لمس يخصم 15٪ من الطاقة',
        GameOverReason.time => 'اجمع الحد الأدنى من الكوينز قبل نفاد الوقت',
      };
}
