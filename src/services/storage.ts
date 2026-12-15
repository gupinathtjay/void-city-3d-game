import { GameSettings, PlayerStats } from '../types/game';

const SETTINGS_KEY = 'void_city_settings_v1';
const STATS_KEY = 'void_city_stats_v1';

export const DEFAULT_SETTINGS: GameSettings = {
  masterVolume: 0.8,
  sfxVolume: 0.85,
  musicVolume: 0.5,
  graphicsQuality: 'medium',
  fpsLimit: 60,
  renderScale: 1.0,
  mouseSteering: false,
  mouseSensitivity: 1.2,
  showFps: true,
  touchControls: false,
  selectedSkinId: 'void_classic',
};

export const DEFAULT_STATS: PlayerStats = {
  totalMatches: 0,
  totalWins: 0,
  totalObjectsEaten: 0,
  totalScore: 0,
  bestClassicScore: 0,
  bestEndlessScore: 0,
  maxRadiusAchieved: 1.15,
  unlockedSkins: ['void_classic', 'neon_cyber'],
};

export class StorageService {
  public static loadSettings(): GameSettings {
    try {
      const data = localStorage.getItem(SETTINGS_KEY);
      if (data) {
        return { ...DEFAULT_SETTINGS, ...JSON.parse(data) };
      }
    } catch {
      // LocalStorage access fail fallback
    }
    return DEFAULT_SETTINGS;
  }

  public static saveSettings(settings: GameSettings): void {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // Failed to save
    }
  }

  public static loadStats(): PlayerStats {
    try {
      const data = localStorage.getItem(STATS_KEY);
      if (data) {
        return { ...DEFAULT_STATS, ...JSON.parse(data) };
      }
    } catch {
      // Fallback
    }
    return DEFAULT_STATS;
  }

  public static saveStats(stats: PlayerStats): void {
    try {
      localStorage.setItem(STATS_KEY, JSON.stringify(stats));
    } catch {
      // Failed to save
    }
  }

  public static recordMatchEnd(
    mode: 'classic' | 'practice' | 'endless',
    score: number,
    rank: number,
    objectsEaten: number,
    finalRadius: number
  ): PlayerStats {
    const stats = this.loadStats();

    stats.totalMatches += 1;
    if (rank === 1 && mode === 'classic') {
      stats.totalWins += 1;
    }
    stats.totalObjectsEaten += objectsEaten;
    stats.totalScore += score;
    stats.maxRadiusAchieved = Math.max(stats.maxRadiusAchieved, finalRadius);

    if (mode === 'classic') {
      stats.bestClassicScore = Math.max(stats.bestClassicScore, score);
    } else if (mode === 'endless') {
      stats.bestEndlessScore = Math.max(stats.bestEndlessScore, score);
    }

    // Check unlocks
    if (stats.totalScore >= 10000 && !stats.unlockedSkins.includes('solar_flare')) {
      stats.unlockedSkins.push('solar_flare');
    }
    if (objectsEaten >= 100 && !stats.unlockedSkins.includes('toxic_abyss')) {
      stats.unlockedSkins.push('toxic_abyss');
    }
    if (stats.totalWins >= 1 && !stats.unlockedSkins.includes('cosmic_singularity')) {
      stats.unlockedSkins.push('cosmic_singularity');
    }

    this.saveStats(stats);
    return stats;
  }
}
