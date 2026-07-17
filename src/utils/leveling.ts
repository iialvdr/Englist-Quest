export function xpToLevel(xp: number): number {
  if (xp >= 55000) return 10;
  if (xp >= 40000) return 9;
  if (xp >= 30000) return 8;
  if (xp >= 22000) return 7;
  if (xp >= 15000) return 6;
  if (xp >= 10000) return 5;
  if (xp >= 6000) return 4;
  if (xp >= 3000) return 3;
  if (xp >= 1000) return 2;
  return 1;
}

export function xpToNextLevel(xp: number): number {
  if (xp >= 55000) return 0;
  if (xp >= 40000) return 55000 - xp;
  if (xp >= 30000) return 40000 - xp;
  if (xp >= 22000) return 30000 - xp;
  if (xp >= 15000) return 22000 - xp;
  if (xp >= 10000) return 15000 - xp;
  if (xp >= 6000) return 10000 - xp;
  if (xp >= 3000) return 6000 - xp;
  if (xp >= 1000) return 3000 - xp;
  return 1000 - xp;
}

export function getLevelTitle(level: number): string {
  const titles: Record<number, string> = {
    1: 'Novice',
    2: 'Apprentice',
    3: 'Student',
    4: 'Scholar',
    5: 'Adept',
    6: 'Expert',
    7: 'Master',
    8: 'Grandmaster',
    9: 'Legend',
    10: 'Mythic',
  };
  return titles[level] || 'Novice';
}

export function calculateScoreMultiplier(streak: number): number {
  if (streak >= 10) return 3;
  if (streak >= 5) return 2.5;
  if (streak >= 3) return 2;
  return 1;
}

export function getXpForLevel(level: number): number {
  const xpMap: Record<number, number> = {
    1: 0,
    2: 1000,
    3: 3000,
    4: 6000,
    5: 10000,
    6: 15000,
    7: 22000,
    8: 30000,
    9: 40000,
    10: 55000,
  };
  return xpMap[level] || 0;
}
