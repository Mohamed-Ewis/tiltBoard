export type GameOverReason = 'energy' | 'time';

export function gameOverTitle(reason: GameOverReason): string {
  return reason === 'energy' ? 'نفدت الطاقة' : ' انتهى الوقت';
}

export function gameOverHint(reason: GameOverReason): string {
  return reason === 'energy'
    ? 'ابتعد عن حواف اللوحة'
    : 'اجمع الكوينز بسرعة أكبر';
}
