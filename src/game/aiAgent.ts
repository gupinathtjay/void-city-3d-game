import { AIPersonality, CompetitorState } from '../types/game';
import { SpatialGrid } from './spatialGrid';
import { CITY_BOUNDS, BASE_AI_SPEED } from './constants';

export class AIAgent {
  public state: CompetitorState;
  private targetX: number = 0;
  private targetZ: number = 0;
  private decisionTimer: number = 0;
  private stuckTimer: number = 0;
  private lastX: number = 0;
  private lastZ: number = 0;

  constructor(
    id: string,
    name: string,
    personality: AIPersonality,
    skinId: string,
    initialX: number,
    initialZ: number
  ) {
    this.state = {
      id,
      name,
      isAI: true,
      aiPersonality: personality,
      position: { x: initialX, z: initialZ },
      velocity: { x: 0, z: 0 },
      radius: 1.15,
      score: 0,
      objectsEaten: 0,
      tier: 1,
      skinId,
      isRespawning: false,
      respawnTimer: 0,
    };
    this.targetX = initialX + (Math.random() - 0.5) * 20;
    this.targetZ = initialZ + (Math.random() - 0.5) * 20;
    this.lastX = initialX;
    this.lastZ = initialZ;
  }

  public update(
    delta: number,
    grid: SpatialGrid,
    allCompetitors: CompetitorState[]
  ): void {
    if (this.state.isRespawning) {
      if (this.state.respawnTimer !== undefined) {
        this.state.respawnTimer -= delta;
        if (this.state.respawnTimer <= 0) {
          this.state.isRespawning = false;
          // Respawn at a random open location
          this.state.position.x = (Math.random() - 0.5) * (CITY_BOUNDS.maxX * 1.4);
          this.state.position.z = (Math.random() - 0.5) * (CITY_BOUNDS.maxZ * 1.4);
          this.state.radius = Math.max(1.15, this.state.radius * 0.7);
        }
      }
      return;
    }

    this.decisionTimer -= delta;
    this.stuckTimer += delta;

    // Check if stuck (barely moved over 1.2s)
    if (this.stuckTimer >= 1.2) {
      const distMovedSq =
        (this.state.position.x - this.lastX) ** 2 +
        (this.state.position.z - this.lastZ) ** 2;
      if (distMovedSq < 1.0) {
        // Pick random unstuck direction
        const angle = Math.random() * Math.PI * 2;
        this.targetX = this.state.position.x + Math.cos(angle) * 30;
        this.targetZ = this.state.position.z + Math.sin(angle) * 30;
        this.decisionTimer = 1.5;
      }
      this.lastX = this.state.position.x;
      this.lastZ = this.state.position.z;
      this.stuckTimer = 0;
    }

    // Make tactical decision periodically
    if (this.decisionTimer <= 0) {
      this.makeDecision(grid, allCompetitors);
      // Stagger AI decision ticks to avoid frame spikes
      this.decisionTimer = 0.35 + Math.random() * 0.25;
    }

    // Move towards target
    const dx = this.targetX - this.state.position.x;
    const dz = this.targetZ - this.state.position.z;
    const dist = Math.sqrt(dx * dx + dz * dz);

    if (dist > 0.1) {
      const speed = BASE_AI_SPEED * (1.0 + Math.min(0.2, this.state.radius * 0.015));
      const targetVx = (dx / dist) * speed;
      const targetVz = (dz / dist) * speed;

      // Smooth acceleration
      this.state.velocity.x += (targetVx - this.state.velocity.x) * Math.min(1.0, delta * 5.0);
      this.state.velocity.z += (targetVz - this.state.velocity.z) * Math.min(1.0, delta * 5.0);
    } else {
      this.decisionTimer = 0; // reached target, find new one
    }

    // Update position
    this.state.position.x += this.state.velocity.x * delta;
    this.state.position.z += this.state.velocity.z * delta;

    // Hard clamp to city bounds
    this.state.position.x = Math.max(CITY_BOUNDS.minX, Math.min(CITY_BOUNDS.maxX, this.state.position.x));
    this.state.position.z = Math.max(CITY_BOUNDS.minZ, Math.min(CITY_BOUNDS.maxZ, this.state.position.z));
  }

  private makeDecision(grid: SpatialGrid, allCompetitors: CompetitorState[]): void {
    const personality = this.state.aiPersonality || 'balanced';
    const myPos = this.state.position;
    const myRadius = this.state.radius;

    // 1. Threat avoidance: Check for nearby holes that are bigger by >= 15%
    let threatVectorX = 0;
    let threatVectorZ = 0;
    let threatCount = 0;

    // 2. Prey chasing: Check for nearby holes smaller by >= 20%
    let preyCandidate: CompetitorState | null = null;
    let minPreyDistSq = Infinity;

    for (const other of allCompetitors) {
      if (other.id === this.state.id || other.isRespawning) continue;

      const odx = other.position.x - myPos.x;
      const odz = other.position.z - myPos.z;
      const distSq = odx * odx + odz * odz;

      // Big threat avoidance
      if (other.radius > myRadius * 1.15 && distSq < (myRadius * 8) ** 2) {
        threatVectorX -= odx;
        threatVectorZ -= odz;
        threatCount++;
      }

      // Prey hunting (especially Aggressive & Balanced)
      if (
        (personality === 'aggressive' || personality === 'balanced') &&
        other.radius < myRadius * 0.8 &&
        distSq < (myRadius * 7) ** 2
      ) {
        if (distSq < minPreyDistSq) {
          minPreyDistSq = distSq;
          preyCandidate = other;
        }
      }
    }

    // If threatened and defensive/balanced/explorer, flee!
    if (threatCount > 0 && personality !== 'aggressive') {
      const len = Math.sqrt(threatVectorX * threatVectorX + threatVectorZ * threatVectorZ) || 1;
      this.targetX = myPos.x + (threatVectorX / len) * 35;
      this.targetZ = myPos.z + (threatVectorZ / len) * 35;
      this.clampTargetToBounds();
      return;
    }

    // If aggressive and prey spotted nearby, chase prey!
    if (preyCandidate && (personality === 'aggressive' || Math.random() < 0.6)) {
      this.targetX = preyCandidate.position.x;
      this.targetZ = preyCandidate.position.z;
      this.clampTargetToBounds();
      return;
    }

    // Otherwise find best edible items using Spatial Grid!
    const searchRadius = 30 + myRadius * 3;
    const candidates = grid.queryRadius(myPos.x, myPos.z, searchRadius);

    // Filter to objects the AI can actually eat (requiredRadius <= myRadius * 0.98)
    const edible = candidates.filter((item) => item.requiredRadius <= myRadius * 0.98);

    if (edible.length > 0) {
      let bestItem = edible[0];
      let bestScore = -Infinity;

      for (const item of edible) {
        const dx = item.x - myPos.x;
        const dz = item.z - myPos.z;
        const dist = Math.sqrt(dx * dx + dz * dz) + 0.5;

        let evalScore = 0;
        if (personality === 'growth') {
          // Favors higher growth values strongly
          evalScore = (item.growthValue * 1500 + item.scoreValue) / dist;
        } else if (personality === 'aggressive') {
          // Favors highest score and dense areas
          evalScore = (item.scoreValue * 2.0) / (dist * 0.8);
        } else if (personality === 'explorer') {
          // Favors further away items to explore the city
          evalScore = item.scoreValue / Math.sqrt(dist);
        } else {
          // Balanced / Defensive: closest edible item
          evalScore = item.scoreValue / dist;
        }

        if (evalScore > bestScore) {
          bestScore = evalScore;
          bestItem = item;
        }
      }

      this.targetX = bestItem.x;
      this.targetZ = bestItem.z;
    } else {
      // No edible items nearby: wander toward city center or random waypoint
      const wanderAngle = Math.random() * Math.PI * 2;
      const wanderDist = 25 + Math.random() * 20;
      this.targetX = myPos.x + Math.cos(wanderAngle) * wanderDist;
      this.targetZ = myPos.z + Math.sin(wanderAngle) * wanderDist;
    }

    this.clampTargetToBounds();
  }

  private clampTargetToBounds() {
    this.targetX = Math.max(CITY_BOUNDS.minX + 8, Math.min(CITY_BOUNDS.maxX - 8, this.targetX));
    this.targetZ = Math.max(CITY_BOUNDS.minZ + 8, Math.min(CITY_BOUNDS.maxZ - 8, this.targetZ));
  }
}
