export type Lang = 'ar' | 'en' | 'fr';

export const LANG_CYCLE: Lang[] = ['ar', 'en', 'fr'];

export const LANG_LABELS: Record<Lang, string> = {
  ar: 'العربية',
  en: 'English',
  fr: 'Français',
};

type Dict = {
  appName: string;
  tagline: string;
  startGame: string;
  continueGame: string;
  shop: string;
  calibrate: string;
  calibrateBody: string;
  start: string;
  back: string;
  level: string;
  health: string;
  energy: string;
  score: string;
  highScore: string;
  timeLeft: string;
  coins: string;
  gameOver: string;
  victory: string;
  nextLevel: string;
  retry: string;
  menu: string;
  shareScore: string;
  language: string;
  watchAdCoins: string;
  watchAdRevive: string;
  reviveOnce: string;
  buy: string;
  owned: string;
  equipped: string;
  wallet: string;
  shieldName: string;
  shieldDesc: string;
  skinClassic: string;
  skinNeon: string;
  skinEmber: string;
  skinToxic: string;
  outOfEnergy: string;
  outOfTime: string;
  energyHint: string;
  timeHint: string;
  wellDone: string;
  levelComplete: string;
  shareMessage: string;
  downloadLink: string;
  adLoading: string;
  adUnavailable: string;
  coinsGranted: string;
  revived: string;
  shopTitle: string;
  close: string;
  invincible: string;
  stunned: string;
  enemies: string;
  holdSteady: string;
};

export const translations: Record<Lang, Dict> = {
  ar: {
    appName: 'رحلة نانو',
    tagline: 'أمل الجهاز، اجمع الكوينز، وتجنّب الحدود الخطرة',
    startGame: 'ابدأ اللعب',
    continueGame: 'متابعة',
    shop: 'المتجر',
    calibrate: 'معايرة الإمالة',
    calibrateBody:
      'أمسك الجهاز أفقيًا في وضع اللعب الطبيعي، ثم اضغط ابدأ لقفل نقطة الصفر. الإمالة تحرك نانو بسلاسة.',
    start: 'ابدأ',
    back: 'رجوع',
    level: 'المرحلة',
    health: 'الصحة',
    energy: 'الطاقة',
    score: 'النتيجة',
    highScore: 'أعلى نتيجة',
    timeLeft: 'الوقت المتبقي',
    coins: 'كوينز',
    gameOver: 'انتهت اللعبة',
    victory: 'فوز!',
    nextLevel: 'المرحلة التالية',
    retry: 'إعادة المحاولة',
    menu: 'القائمة',
    shareScore: 'مشاركة النتيجة',
    language: 'اللغة',
    watchAdCoins: 'شاهد إعلانًا +500 كوينز',
    watchAdRevive: 'شاهد فيديو للإحياء',
    reviveOnce: 'إحياء مرة واحدة لكل جولة',
    buy: 'شراء',
    owned: 'مملوك',
    equipped: 'مُجهّز',
    wallet: 'رصيدك',
    shieldName: 'درع الحدود',
    shieldDesc: 'يخفض ضرر الحدود إلى النصف لمدة 5 ثوانٍ',
    skinClassic: 'كلاسيك',
    skinNeon: 'نيون سماوي',
    skinEmber: 'جمر بركاني',
    skinToxic: 'سامّ',
    outOfEnergy: 'نفدت الطاقة',
    outOfTime: 'انتهى الوقت',
    energyHint: 'ابتعد عن الحدود الحمراء والأعداء',
    timeHint: 'اجمع الكوينز بسرعة أكبر',
    wellDone: 'أحسنت!',
    levelComplete: 'أكملت المرحلة',
    shareMessage: 'حصلت على {score} كوينز في رحلة نانو! هل تستطيع التفوق عليّ؟ 🔥',
    downloadLink: 'https://nanosquest.game/download',
    adLoading: 'جاري تحميل الإعلان…',
    adUnavailable: 'الإعلان غير متاح الآن',
    coinsGranted: '+500 كوينز!',
    revived: 'تمت إعادة الإحياء!',
    shopTitle: 'متجر نانو',
    close: 'إغلاق',
    invincible: 'حماية',
    stunned: 'مصدوم',
    enemies: 'أعداء',
    holdSteady: 'اثبت…',
  },
  en: {
    appName: "Nano's Quest",
    tagline: 'Tilt to move, collect coins, dodge the neon borders',
    startGame: 'Start Game',
    continueGame: 'Continue',
    shop: 'Shop',
    calibrate: 'Tilt Calibration',
    calibrateBody:
      'Hold the phone in landscape at your natural play angle, then tap Start to lock zero. Tilting moves Nano smoothly.',
    start: 'Start',
    back: 'Back',
    level: 'Level',
    health: 'Health',
    energy: 'Energy',
    score: 'Score',
    highScore: 'High Score',
    timeLeft: 'Time Left',
    coins: 'Coins',
    gameOver: 'Game Over',
    victory: 'Victory!',
    nextLevel: 'Next Level',
    retry: 'Retry',
    menu: 'Menu',
    shareScore: 'Share Score',
    language: 'Lang',
    watchAdCoins: 'Watch Ad for +500 Coins',
    watchAdRevive: 'Watch Video to Revive',
    reviveOnce: 'One revive per run',
    buy: 'Buy',
    owned: 'Owned',
    equipped: 'Equipped',
    wallet: 'Wallet',
    shieldName: 'Border Shield',
    shieldDesc: 'Halves border damage for 5 seconds',
    skinClassic: 'Classic',
    skinNeon: 'Cyber Neon',
    skinEmber: 'Volcanic Ember',
    skinToxic: 'Toxic Glow',
    outOfEnergy: 'Out of Energy',
    outOfTime: 'Time Up',
    energyHint: 'Stay clear of red borders and enemies',
    timeHint: 'Collect coins faster',
    wellDone: 'Well Done!',
    levelComplete: 'You cleared level',
    shareMessage: "I just scored {score} coins in Nano's Quest! Can you beat me? 🔥",
    downloadLink: 'https://nanosquest.game/download',
    adLoading: 'Loading ad…',
    adUnavailable: 'Ad unavailable right now',
    coinsGranted: '+500 coins!',
    revived: 'Revived!',
    shopTitle: "Nano's Shop",
    close: 'Close',
    invincible: 'Invincible',
    stunned: 'Stunned',
    enemies: 'Enemies',
    holdSteady: 'Hold steady…',
  },
  fr: {
    appName: 'La Quête de Nano',
    tagline: 'Inclinez pour bouger, collectez les pièces, évitez les bords',
    startGame: 'Commencer',
    continueGame: 'Continuer',
    shop: 'Boutique',
    calibrate: 'Calibration',
    calibrateBody:
      "Tenez le téléphone en paysage dans votre position naturelle, puis appuyez sur Démarrer pour fixer le zéro. L'inclinaison déplace Nano.",
    start: 'Démarrer',
    back: 'Retour',
    level: 'Niveau',
    health: 'Santé',
    energy: 'Énergie',
    score: 'Score',
    highScore: 'Meilleur score',
    timeLeft: 'Temps restant',
    coins: 'Pièces',
    gameOver: 'Partie terminée',
    victory: 'Victoire !',
    nextLevel: 'Niveau suivant',
    retry: 'Réessayer',
    menu: 'Menu',
    shareScore: 'Partager le score',
    language: 'Langue',
    watchAdCoins: 'Pub pour +500 pièces',
    watchAdRevive: 'Vidéo pour revivre',
    reviveOnce: 'Une réanimation par partie',
    buy: 'Acheter',
    owned: 'Possédé',
    equipped: 'Équipé',
    wallet: 'Portefeuille',
    shieldName: 'Bouclier des bords',
    shieldDesc: 'Réduit de moitié les dégâts des bords pendant 5 s',
    skinClassic: 'Classique',
    skinNeon: 'Néon cyber',
    skinEmber: 'Braise volcanique',
    skinToxic: 'Toxique',
    outOfEnergy: "Plus d'énergie",
    outOfTime: 'Temps écoulé',
    energyHint: 'Évitez les bords rouges et les ennemis',
    timeHint: 'Collectez les pièces plus vite',
    wellDone: 'Bravo !',
    levelComplete: 'Niveau terminé',
    shareMessage:
      "Je viens de marquer {score} pièces dans La Quête de Nano ! Tu peux faire mieux ? 🔥",
    downloadLink: 'https://nanosquest.game/download',
    adLoading: 'Chargement de la pub…',
    adUnavailable: 'Publicité indisponible',
    coinsGranted: '+500 pièces !',
    revived: 'Réanimé !',
    shopTitle: 'Boutique Nano',
    close: 'Fermer',
    invincible: 'Invincible',
    stunned: 'Étourdi',
    enemies: 'Ennemis',
    holdSteady: 'Restez stable…',
  },
};

export function t(lang: Lang): Dict {
  return translations[lang] ?? translations.en;
}

export function formatShareMessage(lang: Lang, score: number): string {
  const dict = t(lang);
  return `${dict.shareMessage.replace('{score}', String(score))}\n${dict.downloadLink}`;
}

export function isRtl(lang: Lang): boolean {
  return lang === 'ar';
}
