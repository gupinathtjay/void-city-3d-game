# VOID CITY — Game Design Document (GDD)

## 1. Executive Summary
- **Game Name**: VOID CITY
- **Genre**: Casual 3D Arcade / City Devourer / AI Competition
- **Inspiration**: Core premise of Hole.io, reimagined with an original dark sci-fi neon aesthetic, balanced progression physics, and low-spec optimization.
- **Engine**: Godot 4.x / Three.js WebGL

## 2. Core Mechanics & Growth Formula
- **Growth Math**: Radius starts at 1.15m. When an object is swallowed:
  $$\Delta R = \text{growthValue} \times \frac{1}{1 + R \times 0.14}$$
  This diminishing growth curve ensures small objects provide immediate satisfaction at the start without allowing high-tier objects to break the scale at later stages.
- **Predator Mechanic**: If a competitor hole is $\ge 25\%$ larger than an opponent, it can consume the opponent hole for $+1,000$ points. The defeated hole respawns in 4 seconds with a $25\%$ size penalty.

## 3. Game Modes
1. **Classic Mode**: 120-second match against 5 AI competitors. Live leaderboard and final podium standings.
2. **Practice Mode**: Single-player sandbox. No timer, no opponents. Ideal for learning district layouts and size thresholds.
3. **Endless Mode**: Continuous play with respawning street props and progressive difficulty.
