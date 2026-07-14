export function xpToLevel(xp: number): number {
  if (xp >= 2000) return 6;
  if (xp >= 1000) return 5;
  if (xp >= 500) return 4;
  if (xp >= 250) return 3;
  if (xp >= 100) return 2;
  return 1;
}

export function xpToNextLevel(xp: number): number {
  if (xp >= 2000) return 0;
  if (xp >= 1000) return 2000 - xp;
  if (xp >= 500) return 1000 - xp;
  if (xp >= 250) return 500 - xp;
  if (xp >= 100) return 250 - xp;
  return 100 - xp;
}

export function getLevelTitle(level: number): string {
  const titles: Record<number, string> = {
    1: 'Novice',
    2: 'Apprentice',
    3: 'Scholar',
    4: 'Expert',
    5: 'Master',
    6: 'Legend',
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
    2: 100,
    3: 250,
    4: 500,
    5: 1000,
    6: 2000,
  };
  return xpMap[level] || 0;
}
