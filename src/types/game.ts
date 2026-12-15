export type GameMode = 'classic' | 'practice' | 'endless';

export type GraphicsQuality = 'low' | 'medium' | 'high';

export interface GameSettings {
  masterVolume: number; // 0 - 1
  sfxVolume: number; // 0 - 1
  musicVolume: number; // 0 - 1
  graphicsQuality: GraphicsQuality;
  fpsLimit: 30 | 60 | 0; // 0 = uncapped
  renderScale: number; // 0.75, 1.0, 1.25
  mouseSteering: boolean;
  mouseSensitivity: number; // 0.5 - 2.5
  showFps: boolean;
  touchControls: boolean;
  selectedSkinId: string;
}

export interface PlayerStats {
  totalMatches: number;
  totalWins: number;
  totalObjectsEaten: number;
  totalScore: number;
  bestClassicScore: number;
  bestEndlessScore: number;
  maxRadiusAchieved: number;
  unlockedSkins: string[];
}

export interface HoleSkin {
  id: string;
  name: string;
  description: string;
  innerColor: string;
  rimColor: string;
  glowColor: string;
  particleColor: string;
  unlockedByDefault: boolean;
  unlockRequirement: string;
}

export type AIPersonality = 'aggressive' | 'balanced' | 'explorer' | 'growth' | 'defensive';

export interface CompetitorState {
  id: string;
  name: string;
  isAI: boolean;
  aiPersonality?: AIPersonality;
  position: { x: number; z: number };
  velocity: { x: number; z: number };
  radius: number;
  score: number;
  objectsEaten: number;
  tier: number;
  skinId: string;
  isRespawning?: boolean;
  respawnTimer?: number;
}

export type ObjectTier = 1 | 2 | 3 | 4 | 5;

export interface CityObjectType {
  typeId: string;
  name: string;
  tier: ObjectTier;
  requiredRadius: number;
  scoreValue: number;
  growthValue: number;
  boundingRadius: number;
  height: number;
}

export interface ActiveObjectItem {
  id: number;
  typeId: string;
  x: number;
  y: number;
  z: number;
  rotationY: number;
  scale: number;
  tier: ObjectTier;
  requiredRadius: number;
  scoreValue: number;
  growthValue: number;
  boundingRadius: number;
  isFalling: boolean;
  fallProgress: number; // 0 to 1
  consumedBy?: string; // competitor id
  initialY: number;
}

export interface MatchResult {
  mode: GameMode;
  score: number;
  rank: number;
  totalCompetitors: number;
  objectsEaten: number;
  maxRadius: number;
  matchDuration: number;
  leaderboard: Array<{
    name: string;
    isPlayer: boolean;
    score: number;
    radius: number;
    objectsEaten: number;
  }>;
}

export interface EatFeedItem {
  id: string;
  text: string;
  color: string;
  timestamp: number;
}
