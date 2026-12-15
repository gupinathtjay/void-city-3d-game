import { ActiveObjectItem } from '../types/game';

/**
 * 2D Spatial Partitioning Hash Grid for ultra-fast object querying.
 * Reduces O(N * M) distance queries down to O(1) cell buckets.
 */
export class SpatialGrid {
  private cellSize: number;
  private buckets: Map<string, Set<number>> = new Map();
  private objectLookup: Map<number, ActiveObjectItem> = new Map();

  constructor(cellSize: number = 12) {
    this.cellSize = cellSize;
  }

  private hashKey(cellX: number, cellZ: number): string {
    return `${cellX}_${cellZ}`;
  }

  private getCellCoord(pos: number): number {
    return Math.floor(pos / this.cellSize);
  }

  public clear(): void {
    this.buckets.clear();
    this.objectLookup.clear();
  }

  public insert(item: ActiveObjectItem): void {
    this.objectLookup.set(item.id, item);
    const cellX = this.getCellCoord(item.x);
    const cellZ = this.getCellCoord(item.z);
    const key = this.hashKey(cellX, cellZ);

    let bucket = this.buckets.get(key);
    if (!bucket) {
      bucket = new Set();
      this.buckets.set(key, bucket);
    }
    bucket.add(item.id);
  }

  public remove(id: number): void {
    const item = this.objectLookup.get(id);
    if (!item) return;

    const cellX = this.getCellCoord(item.x);
    const cellZ = this.getCellCoord(item.z);
    const key = this.hashKey(cellX, cellZ);
    const bucket = this.buckets.get(key);
    if (bucket) {
      bucket.delete(id);
      if (bucket.size === 0) {
        this.buckets.delete(key);
      }
    }
    this.objectLookup.delete(id);
  }

  /**
   * Find candidate objects near (centerX, centerZ) within searchRadius
   */
  public queryRadius(centerX: number, centerZ: number, searchRadius: number): ActiveObjectItem[] {
    const results: ActiveObjectItem[] = [];
    const minCellX = this.getCellCoord(centerX - searchRadius);
    const maxCellX = this.getCellCoord(centerX + searchRadius);
    const minCellZ = this.getCellCoord(centerZ - searchRadius);
    const maxCellZ = this.getCellCoord(centerZ + searchRadius);

    const radiusSq = searchRadius * searchRadius;

    for (let cx = minCellX; cx <= maxCellX; cx++) {
      for (let cz = minCellZ; cz <= maxCellZ; cz++) {
        const bucket = this.buckets.get(this.hashKey(cx, cz));
        if (bucket) {
          for (const id of bucket) {
            const item = this.objectLookup.get(id);
            if (item && !item.isFalling) {
              const dx = item.x - centerX;
              const dz = item.z - centerZ;
              if (dx * dx + dz * dz <= radiusSq) {
                results.push(item);
              }
            }
          }
        }
      }
    }

    return results;
  }

  public getItem(id: number): ActiveObjectItem | undefined {
    return this.objectLookup.get(id);
  }

  public getAllActive(): ActiveObjectItem[] {
    return Array.from(this.objectLookup.values()).filter((i) => !i.isFalling);
  }
}
