# VOID CITY — Project Architecture

## Subsystem Architecture
```
VOID_CITY/
├── project.godot                     # Godot 4 project configuration
├── docs/                             # Complete technical & porting guides
│   ├── GAME_DESIGN_DOCUMENT.md
│   ├── PROJECT_ARCHITECTURE.md
│   ├── PERFORMANCE_GUIDE.md
│   ├── PERFORMANCE_REPORT.md
│   ├── WINDOWS_BUILD_GUIDE.md
│   └── ANDROID_PORTING_GUIDE.md
├── src/
│   ├── types/game.ts                 # Core game types & competitor interfaces
│   ├── services/
│   │   ├── audio.ts                  # Procedural Web Audio API sound synthesizer
│   │   └── storage.ts                # Offline persistent save system
│   ├── game/
│   │   ├── constants.ts              # Object catalog, skins, and city dimensions
│   │   ├── spatialGrid.ts            # O(1) 2D Spatial Hash Grid
│   │   ├── holeVortex.ts             # 3D Black Hole event horizon & accretion mesh
│   │   ├── proceduralModels.ts       # 3-12 part procedural low-poly composite models
│   │   ├── aiAgent.ts                # 5 deterministic AI personalities
│   │   ├── voidCityEngine.ts         # Full 3D game loop, physics & camera tracking
│   │   └── godotFilesContent.ts      # Complete Godot 4.x source code registry
│   └── components/
│       ├── HUD.tsx                   # In-game HUD, minimap radar, & leaderboard
│       ├── MainMenu.tsx              # Mode selection & high score stats
│       ├── PauseMenu.tsx             # In-game pause & settings
│       ├── ResultsModal.tsx          # Match results, podium & celebration
│       ├── SettingsModal.tsx         # Low-spec graphics scaler & audio sliders
│       ├── SkinsModal.tsx            # Hole skin wardrobe
│       ├── VirtualJoystick.tsx       # Touch controls for mobile/tablet
│       └── GodotHubModal.tsx         # Godot 4.x project inspector & ZIP exporter
```
