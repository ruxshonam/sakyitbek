import { Achievement, PlayerProgress, SavedDrawing } from '../types/app';

const STORAGE_KEY = 'zukko_player_progress_v1';

const DEFAULT_PROGRESS: PlayerProgress = {
  stars: 0,
  gamesPlayed: 0,
  memoryWins: 0,
  mathBestScore: 0,
  wordsSolved: 0,
  songsPlayed: 0,
  drawingsSaved: 0,
  unlockedBadges: [],
  drawings: [],
};

export const BADGE_DEFINITIONS: Omit<Achievement, 'unlocked'>[] = [
  {
    id: 'first_step',
    title: 'Birinchi qadam',
    description: 'Istalgan birinchi o‘yinni yakunlang, kuy chaling yoki rasm saqlang.',
    requiredText: '1 ta mashg‘ulot',
  },
  {
    id: 'memory_master',
    title: 'Xotira ustasi',
    description: 'Xotira kartalari o‘yinida 2 marta g‘olib bo‘ling.',
    requiredText: '2 ta g‘alaba',
  },
  {
    id: 'math_whiz',
    title: 'Matematika bilimdoni',
    description: 'Matematika sarguzashtida 80+ ball to‘plang.',
    requiredText: '80+ ball',
  },
  {
    id: 'word_builder',
    title: 'So‘z topag‘on',
    description: 'Kamida 5 ta o‘zbekcha so‘zni to‘g‘ri tuzing.',
    requiredText: '5 ta so‘z',
  },
  {
    id: 'young_artist',
    title: 'Yosh rassom',
    description: 'Ijod studiyasida chizgan rasmingizni galereyaga saqlang.',
    requiredText: '1 ta rasm',
  },
  {
    id: 'music_maker',
    title: 'Yosh musiqachi',
    description: 'Ksilofonda kamida 1 ta qo‘shiqni oxirigacha chaling.',
    requiredText: '1 ta kuy',
  },
];

function evaluateBadges(progress: PlayerProgress): string[] {
  const badges = new Set(progress.unlockedBadges);
  if (
    progress.gamesPlayed >= 1 ||
    progress.drawingsSaved >= 1 ||
    progress.songsPlayed >= 1
  ) {
    badges.add('first_step');
  }
  if (progress.memoryWins >= 2) {
    badges.add('memory_master');
  }
  if (progress.mathBestScore >= 80) {
    badges.add('math_whiz');
  }
  if (progress.wordsSolved >= 5) {
    badges.add('word_builder');
  }
  if (progress.drawingsSaved >= 1) {
    badges.add('young_artist');
  }
  if (progress.songsPlayed >= 1) {
    badges.add('music_maker');
  }
  return Array.from(badges);
}

export function loadProgress(): PlayerProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      unlockedBadges: Array.isArray(parsed.unlockedBadges) ? parsed.unlockedBadges : [],
      drawings: Array.isArray(parsed.drawings) ? parsed.drawings : [],
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(next: PlayerProgress): PlayerProgress {
  const withBadges: PlayerProgress = {
    ...next,
    unlockedBadges: evaluateBadges(next),
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(withBadges));
  } catch {
    try {
      const trimmed: PlayerProgress = {
        ...withBadges,
        drawings: withBadges.drawings.slice(0, 6),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
      return trimmed;
    } catch {
      // Ignore storage error
    }
  }
  return withBadges;
}

export function addSavedDrawing(current: PlayerProgress, drawing: SavedDrawing): PlayerProgress {
  const updated: PlayerProgress = {
    ...current,
    stars: current.stars + 3,
    drawingsSaved: current.drawingsSaved + 1,
    drawings: [drawing, ...current.drawings].slice(0, 12),
  };
  return saveProgress(updated);
}

export function deleteSavedDrawing(current: PlayerProgress, id: string): PlayerProgress {
  const updated: PlayerProgress = {
    ...current,
    drawings: current.drawings.filter((d) => d.id !== id),
  };
  return saveProgress(updated);
}
