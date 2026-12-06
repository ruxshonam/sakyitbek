export type AppSection = 'home' | 'memory' | 'math' | 'words' | 'music' | 'studio' | 'progress';

export type GameState = 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'ROUND_SUMMARY' | 'GAME_OVER';

export interface SavedDrawing {
  id: string;
  title: string;
  dataUrl: string;
  createdAt: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  requiredText: string;
  unlocked: boolean;
}

export interface PlayerProgress {
  stars: number;
  gamesPlayed: number;
  memoryWins: number;
  mathBestScore: number;
  wordsSolved: number;
  songsPlayed: number;
  drawingsSaved: number;
  unlockedBadges: string[];
  drawings: SavedDrawing[];
}
