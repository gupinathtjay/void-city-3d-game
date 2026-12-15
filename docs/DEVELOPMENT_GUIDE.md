# VOID CITY — Development Guide

## Project Setup & Workflow
VOID CITY is designed with a dual-engine architecture:
1. **Interactive WebGL Core (Three.js)**: Runs in modern desktop/mobile web browsers with instant preview.
2. **Native Godot 4.x Engine Source**: Located in the project files and exportable via the in-app Godot Hub.

## Directory Structure
- `/scenes/`: Godot 4 `.tscn` scene trees (main, player, city, AI, UI).
- `/scripts/`: Modular GDScript modules for controllers, spatial grid, match timing, and audio.
- `/src/game/`: Core Three.js engine, procedural models, spatial partitioning grid, and AI state machines.
- `/src/components/`: HUD, minimap radar, main menu, pause menu, results podium, settings modal, and Godot 4 export hub.
- `/src/services/`: Procedural Web Audio API sound synthesizer and persistent localStorage save manager.
- `/docs/`: Architectural blueprints, performance reports, and platform build guides.

## Adding New City Objects
To add a new object to the city:
1. Add its type specifications to `OBJECT_CATALOG` in `/src/game/constants.ts` (define `requiredRadius`, `scoreValue`, `growthValue`, and `tier`).
2. Add its procedural 3D composite mesh method in `ModelFactory` in `/src/game/proceduralModels.ts`.
3. Register it in `populateCityProps()` in `/src/game/voidCityEngine.ts`.
4. In Godot 4, add the corresponding `CityObject` subscene inheriting from `city_object.tscn`.
