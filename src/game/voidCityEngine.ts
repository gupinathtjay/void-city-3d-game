import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ActiveObjectItem,
  CompetitorState,
  GameMode,
  GameSettings,
  HoleSkin,
  MatchResult,
} from '../types/game';
import {
  AI_CONFIGS,
  AVAILABLE_SKINS,
  BASE_PLAYER_SPEED,
  CITY_BOUNDS,
  CITY_HALF_SIZE,
  CLASSIC_MATCH_DURATION,
  INITIAL_HOLE_RADIUS,
  OBJECT_CATALOG,
} from './constants';
import { ModelFactory, MaterialPalette } from './proceduralModels';
import { SpatialGrid } from './spatialGrid';
import { AIAgent } from './aiAgent';
import { HoleVortexMesh } from './holeVortex';
import { soundEngine } from '../services/audio';

export interface EngineCallbacks {
  onScoreUpdate: (score: number, radius: number, tier: number) => void;
  onTimeUpdate: (timeLeft: number) => void;
  onLeaderboardUpdate: (
    leaderboard: Array<{
      id: string;
      name: string;
      isPlayer: boolean;
      score: number;
      radius: number;
      tier: number;
      rank: number;
    }>
  ) => void;
  onPositionsUpdate?: (
    playerPos: { x: number; z: number },
    aiPositions: Array<{ x: number; z: number; isPlayer: boolean; radius: number }>
  ) => void;
  onPauseToggle?: (isPaused: boolean) => void;
  onFeedMessage: (text: string, color: string) => void;
  onMatchComplete: (result: MatchResult) => void;
  onFpsUpdate: (fps: number, drawCalls: number, objectCount: number) => void;
}

export class VoidCityEngine {
  private container: HTMLElement;
  private callbacks: EngineCallbacks;
  private settings: GameSettings;
  private mode: GameMode;

  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private isSoftwareGl: boolean = false;

  private spatialGrid: SpatialGrid;
  private objectMeshes: Map<number, THREE.Group> = new Map();
  private activeItems: Map<number, ActiveObjectItem> = new Map();

  // Player state
  public playerState: CompetitorState;
  private playerVortex: HoleVortexMesh;
  private inputVector: { x: number; z: number } = { x: 0, z: 0 };
  private mouseScreenPos: { x: number; y: number } | null = null;
  private isPaused: boolean = false;
  private isGameOver: boolean = false;

  // AI agents
  private aiAgents: AIAgent[] = [];
  private aiVortexes: Map<string, HoleVortexMesh> = new Map();

  // Match loop variables
  private lastFrameTime: number = performance.now();
  private matchTimer: number = CLASSIC_MATCH_DURATION;
  private matchDuration: number = CLASSIC_MATCH_DURATION;
  private elapsedMatchTime: number = 0;
  private propRespawnTimer: number = 0;
  private animFrameId: number = 0;
  private nextObjectId: number = 1;

  // Diagnostics
  private frameCount: number = 0;
  private fpsTimer: number = 0;
  private lastFps: number = 60;

  // Key event handlers
  private keysPressed: Record<string, boolean> = {};

  constructor(
    container: HTMLElement,
    mode: GameMode,
    settings: GameSettings,
    callbacks: EngineCallbacks
  ) {
    this.container = container;
    this.mode = mode;
    this.settings = settings;
    this.callbacks = callbacks;
    this.spatialGrid = new SpatialGrid(14);

    // 1. Detect Software WebGL
    this.isSoftwareGl = (() => {
      try {
        const gl = document.createElement('canvas').getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return false;
      }
    })();

    // 2. Initialize Scene & Renderer
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0f172a);
    this.scene.fog = new THREE.FogExp2(0x0f172a, 0.0055);

    const aspect = container.clientWidth / container.clientHeight;
    this.camera = new THREE.PerspectiveCamera(50, aspect, 0.5, 600);
    this.camera.position.set(0, 32, 28);
    this.camera.lookAt(0, 0, 0);

    const isLow = settings.graphicsQuality === 'low' || this.isSoftwareGl;
    this.renderer = new THREE.WebGLRenderer({
      antialias: !isLow,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.setPixelRatio(
      isLow ? 1 : Math.min(window.devicePixelRatio, settings.renderScale)
    );
    this.renderer.shadowMap.enabled = !isLow;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setSize(container.clientWidth, container.clientHeight);

    container.appendChild(this.renderer.domElement);

    // 3. Studio Lighting & Environment Reflection
    try {
      const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
      this.scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
      pmremGenerator.dispose();
    } catch {
      // PMREM fallback
    }

    this.setupLighting();

    // 4. Build City Environment
    this.buildCityTerrain();
    this.populateCityProps();

    // 5. Initialize Player
    const playerSkin =
      AVAILABLE_SKINS.find((s) => s.id === settings.selectedSkinId) || AVAILABLE_SKINS[0];
    this.playerState = {
      id: 'player',
      name: 'Player (You)',
      isAI: false,
      position: { x: 0, z: 0 },
      velocity: { x: 0, z: 0 },
      radius: INITIAL_HOLE_RADIUS,
      score: 0,
      objectsEaten: 0,
      tier: 1,
      skinId: playerSkin.id,
      isRespawning: false,
    };
    this.playerVortex = new HoleVortexMesh(playerSkin, INITIAL_HOLE_RADIUS, true, 'YOU');
    this.scene.add(this.playerVortex.group);

    // 6. Initialize AI Opponents (in Classic and Practice if desired)
    if (this.mode !== 'practice') {
      this.setupAIOpponents();
    }

    // Match Duration
    if (this.mode === 'classic') {
      this.matchTimer = CLASSIC_MATCH_DURATION;
      this.matchDuration = CLASSIC_MATCH_DURATION;
    } else {
      this.matchTimer = 999999;
      this.matchDuration = 999999;
    }

    // Input listeners
    this.setupInputHandlers();

    // Audio hum start
    soundEngine.init();
    soundEngine.startAmbientHum();

    // Start loop
    this.tick = this.tick.bind(this);
    this.lastFrameTime = performance.now();
    this.animFrameId = requestAnimationFrame(this.tick);
  }

  private setupLighting() {
    // Hemisphere light: cool sky blue vs warm asphalt bounce
    const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x1e293b, 0.7);
    hemiLight.position.set(0, 50, 0);
    this.scene.add(hemiLight);

    // Directional Key Light with shadows
    const dirLight = new THREE.DirectionalLight(0xfff7ed, 1.3);
    dirLight.position.set(60, 90, 45);
    if (this.settings.graphicsQuality !== 'low' && !this.isSoftwareGl) {
      dirLight.castShadow = true;
      dirLight.shadow.mapSize.width = 2048;
      dirLight.shadow.mapSize.height = 2048;
      dirLight.shadow.camera.near = 10;
      dirLight.shadow.camera.far = 250;
      const d = 110;
      dirLight.shadow.camera.left = -d;
      dirLight.shadow.camera.right = d;
      dirLight.shadow.camera.top = d;
      dirLight.shadow.camera.bottom = -d;
      dirLight.shadow.bias = -0.0004;
      dirLight.shadow.normalBias = 0.02;
    }
    this.scene.add(dirLight);

    // Subtle ambient
    const ambient = new THREE.AmbientLight(0xffffff, 0.35);
    this.scene.add(ambient);
  }

  private buildCityTerrain() {
    // 1. City Ground Base Plane (Dark Asphalt)
    const groundGeo = new THREE.PlaneGeometry(CITY_HALF_SIZE * 2, CITY_HALF_SIZE * 2);
    groundGeo.rotateX(-Math.PI / 2);
    const ground = new THREE.Mesh(groundGeo, MaterialPalette.roadDark);
    ground.receiveShadow = true;
    this.scene.add(ground);

    // 2. Road Network Grid & Markings
    // Avenues every 40 units along X and Z
    const roadWidth = 9.0;
    const avenueSpacing = 44;

    for (let x = -CITY_HALF_SIZE + 22; x < CITY_HALF_SIZE; x += avenueSpacing) {
      // North-South Avenues
      const roadGeo = new THREE.PlaneGeometry(roadWidth, CITY_HALF_SIZE * 2);
      roadGeo.rotateX(-Math.PI / 2);
      const road = new THREE.Mesh(roadGeo, MaterialPalette.roadDark);
      road.position.set(x, 0.008, 0);
      road.receiveShadow = true;
      this.scene.add(road);

      // Center dashed yellow lane markings
      const dashCount = 28;
      for (let i = -dashCount; i <= dashCount; i++) {
        const dashGeo = new THREE.PlaneGeometry(0.35, 2.2);
        dashGeo.rotateX(-Math.PI / 2);
        const dash = new THREE.Mesh(dashGeo, MaterialPalette.roadLine);
        dash.position.set(x, 0.012, i * 4.8);
        this.scene.add(dash);
      }
    }

    for (let z = -CITY_HALF_SIZE + 22; z < CITY_HALF_SIZE; z += avenueSpacing) {
      // East-West Avenues
      const roadGeo = new THREE.PlaneGeometry(CITY_HALF_SIZE * 2, roadWidth);
      roadGeo.rotateX(-Math.PI / 2);
      const road = new THREE.Mesh(roadGeo, MaterialPalette.roadDark);
      road.position.set(0, 0.009, z);
      road.receiveShadow = true;
      this.scene.add(road);

      // Dashed lane lines
      const dashCount = 28;
      for (let i = -dashCount; i <= dashCount; i++) {
        const dashGeo = new THREE.PlaneGeometry(2.2, 0.35);
        dashGeo.rotateX(-Math.PI / 2);
        const dash = new THREE.Mesh(dashGeo, MaterialPalette.roadLine);
        dash.position.set(i * 4.8, 0.013, z);
        this.scene.add(dash);
      }
    }

    // 3. Central Park & Grass Squares
    const parkGeo = new THREE.PlaneGeometry(36, 36);
    parkGeo.rotateX(-Math.PI / 2);
    const park = new THREE.Mesh(parkGeo, MaterialPalette.grassPark);
    park.position.set(0, 0.015, 0);
    park.receiveShadow = true;
    this.scene.add(park);

    // Crosswalks at intersections
    for (let x = -CITY_HALF_SIZE + 22; x < CITY_HALF_SIZE; x += avenueSpacing) {
      for (let z = -CITY_HALF_SIZE + 22; z < CITY_HALF_SIZE; z += avenueSpacing) {
        // Concrete Sidewalk curbs around block corners
        const blockGeo = new THREE.BoxGeometry(32, 0.18, 32);
        const blockMesh = new THREE.Mesh(blockGeo, MaterialPalette.sidewalk);
        blockMesh.position.set(x + 22, 0.09, z + 22);
        blockMesh.receiveShadow = true;
        this.scene.add(blockMesh);
      }
    }

    // 4. City Boundary Border Walls
    const wallHeight = 4.5;
    const borderMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 });

    const wallNorth = new THREE.Mesh(
      new THREE.BoxGeometry(CITY_HALF_SIZE * 2, wallHeight, 3),
      borderMat
    );
    wallNorth.position.set(0, wallHeight / 2, -CITY_HALF_SIZE);
    const wallSouth = new THREE.Mesh(
      new THREE.BoxGeometry(CITY_HALF_SIZE * 2, wallHeight, 3),
      borderMat
    );
    wallSouth.position.set(0, wallHeight / 2, CITY_HALF_SIZE);
    const wallEast = new THREE.Mesh(
      new THREE.BoxGeometry(3, wallHeight, CITY_HALF_SIZE * 2),
      borderMat
    );
    wallEast.position.set(CITY_HALF_SIZE, wallHeight / 2, 0);
    const wallWest = new THREE.Mesh(
      new THREE.BoxGeometry(3, wallHeight, CITY_HALF_SIZE * 2),
      borderMat
    );
    wallWest.position.set(-CITY_HALF_SIZE, wallHeight / 2, 0);

    this.scene.add(wallNorth, wallSouth, wallEast, wallWest);
  }

  private spawnItem(typeId: string, x: number, z: number, rotationY: number = 0): void {
    const typeDef = OBJECT_CATALOG[typeId];
    if (!typeDef) return;

    const id = this.nextObjectId++;
    const item: ActiveObjectItem = {
      id,
      typeId,
      x,
      y: 0,
      z,
      rotationY,
      scale: 1.0,
      tier: typeDef.tier,
      requiredRadius: typeDef.requiredRadius,
      scoreValue: typeDef.scoreValue,
      growthValue: typeDef.growthValue,
      boundingRadius: typeDef.boundingRadius,
      isFalling: false,
      fallProgress: 0,
      initialY: 0,
    };

    // Create Mesh based on typeId
    let group: THREE.Group;
    switch (typeId) {
      case 'coin':
        group = ModelFactory.createCoin();
        break;
      case 'traffic_cone':
        group = ModelFactory.createTrafficCone();
        break;
      case 'trash_can':
        group = ModelFactory.createTrashCan();
        break;
      case 'fire_hydrant':
        group = ModelFactory.createFireHydrant();
        break;
      case 'flower_pot':
        group = ModelFactory.createFlowerPot();
        break;
      case 'park_bench':
        group = ModelFactory.createParkBench();
        break;
      case 'pedestrian':
        group = ModelFactory.createPedestrian(
          Math.random() > 0.5 ? MaterialPalette.shirtBlue : MaterialPalette.shirtRed
        );
        break;
      case 'street_lamp':
        group = ModelFactory.createStreetLamp();
        break;
      case 'small_tree':
        group = ModelFactory.createSmallTree();
        break;
      case 'bus_shelter':
        group = ModelFactory.createBusShelter();
        break;
      case 'motorcycle':
        group = ModelFactory.createMotorcycle();
        break;
      case 'sedan_car':
        group = ModelFactory.createSedanCar(
          Math.random() < 0.33
            ? MaterialPalette.carYellow
            : Math.random() < 0.66
            ? MaterialPalette.carRed
            : MaterialPalette.carBlue
        );
        break;
      case 'pickup_truck':
        group = ModelFactory.createPickupTruck();
        break;
      case 'park_tree_large':
        group = ModelFactory.createLargeOakTree();
        break;
      case 'city_bus':
        group = ModelFactory.createCityBus();
        break;
      case 'kiosk_food':
        group = ModelFactory.createFoodKiosk();
        break;
      case 'house_suburban':
        group = ModelFactory.createTownHouse();
        break;
      case 'gas_station':
        group = ModelFactory.createGasStation();
        break;
      case 'apartment_complex':
        group = ModelFactory.createApartmentComplex();
        break;
      case 'tower_skyscraper':
        group = ModelFactory.createMetropolisTower();
        break;
      default:
        group = ModelFactory.createTrafficCone();
    }

    group.position.set(x, 0, z);
    group.rotation.y = rotationY;
    this.scene.add(group);

    this.objectMeshes.set(id, group);
    this.activeItems.set(id, item);
    this.spatialGrid.insert(item);
  }

  private respawnPropsIfNeeded(): void {
    if (this.activeItems.size >= 450) return;

    const smallTypes = ['coin', 'coin', 'traffic_cone', 'flower_pot', 'trash_can', 'park_bench', 'pedestrian'];
    for (let i = 0; i < 4; i++) {
      const typeId = smallTypes[Math.floor(Math.random() * smallTypes.length)];
      const rx = (Math.random() - 0.5) * (CITY_BOUNDS.maxX * 1.4);
      const rz = (Math.random() - 0.5) * (CITY_BOUNDS.maxZ * 1.4);
      this.spawnItem(typeId, rx, rz, Math.random() * Math.PI * 2);
    }
  }

  private populateCityProps() {
    // Clean arrays
    this.spatialGrid.clear();
    this.objectMeshes.forEach((mesh) => this.scene.remove(mesh));
    this.objectMeshes.clear();
    this.activeItems.clear();

    // 1. Central Park Area (dense coins, small trees, benches, pedestrians, flower pots)
    for (let i = 0; i < 35; i++) {
      const px = (Math.random() - 0.5) * 32;
      const pz = (Math.random() - 0.5) * 32;
      this.spawnItem('coin', px, pz, Math.random() * Math.PI * 2);
    }
    for (let i = 0; i < 16; i++) {
      const px = (Math.random() - 0.5) * 30;
      const pz = (Math.random() - 0.5) * 30;
      this.spawnItem('pedestrian', px, pz, Math.random() * Math.PI * 2);
    }
    for (let i = 0; i < 10; i++) {
      const px = (Math.random() - 0.5) * 30;
      const pz = (Math.random() - 0.5) * 30;
      this.spawnItem('park_bench', px, pz, Math.random() * Math.PI * 2);
    }
    for (let i = 0; i < 12; i++) {
      const px = (Math.random() - 0.5) * 32;
      const pz = (Math.random() - 0.5) * 32;
      this.spawnItem('flower_pot', px, pz);
    }
    for (let i = 0; i < 14; i++) {
      const px = (Math.random() - 0.5) * 32;
      const pz = (Math.random() - 0.5) * 32;
      this.spawnItem('small_tree', px, pz);
    }
    for (let i = 0; i < 6; i++) {
      const px = (Math.random() - 0.5) * 28;
      const pz = (Math.random() - 0.5) * 28;
      this.spawnItem('park_tree_large', px, pz);
    }

    // 2. City Blocks & Avenues Distribution
    const avenueSpacing = 44;
    for (let bx = -CITY_HALF_SIZE + 22; bx < CITY_HALF_SIZE - 22; bx += avenueSpacing) {
      for (let bz = -CITY_HALF_SIZE + 22; bz < CITY_HALF_SIZE - 22; bz += avenueSpacing) {
        // Skip central park block (0,0)
        if (Math.abs(bx + 22) < 20 && Math.abs(bz + 22) < 20) continue;

        const blockCenterX = bx + 22;
        const blockCenterZ = bz + 22;

        // Sidewalk street furniture along the perimeter of each block
        for (const side of [-14, 14]) {
          this.spawnItem('street_lamp', blockCenterX + side, blockCenterZ + (Math.random() - 0.5) * 20);
          this.spawnItem('trash_can', blockCenterX + side, blockCenterZ + (Math.random() - 0.5) * 20);
          this.spawnItem('traffic_cone', blockCenterX + (Math.random() - 0.5) * 20, blockCenterZ + side);
          this.spawnItem('fire_hydrant', blockCenterX + (Math.random() - 0.5) * 20, blockCenterZ + side);
          this.spawnItem('coin', blockCenterX + (Math.random() - 0.5) * 26, blockCenterZ + side);
        }

        // Inside the block: determine district type
        const distFromCenter = Math.hypot(blockCenterX, blockCenterZ);

        if (distFromCenter < 55) {
          // Inner Commercial District: Food Kiosks, parked cars, bus stops, town houses
          this.spawnItem('kiosk_food', blockCenterX - 7, blockCenterZ - 7, Math.PI / 4);
          this.spawnItem('bus_shelter', blockCenterX + 12, blockCenterZ, 0);
          this.spawnItem('sedan_car', blockCenterX + 8, blockCenterZ + 12, 0);
          this.spawnItem('motorcycle', blockCenterX - 10, blockCenterZ + 12, Math.PI / 2);
          this.spawnItem('house_suburban', blockCenterX + 6, blockCenterZ - 6, 0);
          this.spawnItem('house_suburban', blockCenterX - 6, blockCenterZ + 6, Math.PI);
        } else if (distFromCenter < 95) {
          // Mid District: Gas stations, apartment complexes, pickup trucks, buses
          this.spawnItem('gas_station', blockCenterX - 5, blockCenterZ - 5, 0);
          this.spawnItem('apartment_complex', blockCenterX + 6, blockCenterZ + 6, 0);
          this.spawnItem('city_bus', blockCenterX - 12, blockCenterZ + 8, Math.PI / 2);
          this.spawnItem('pickup_truck', blockCenterX + 12, blockCenterZ - 8, 0);
          this.spawnItem('park_tree_large', blockCenterX + 10, blockCenterZ + 10);
        } else {
          // Outer Metropolis Skyline: Huge Skyscrapers, apartment blocks
          this.spawnItem('tower_skyscraper', blockCenterX, blockCenterZ, (Math.random() * Math.PI) / 2);
          this.spawnItem('apartment_complex', blockCenterX - 8, blockCenterZ + 8, 0);
          this.spawnItem('apartment_complex', blockCenterX + 8, blockCenterZ - 8, Math.PI / 2);
          this.spawnItem('sedan_car', blockCenterX + 13, blockCenterZ, Math.PI / 2);
          this.spawnItem('pickup_truck', blockCenterX - 13, blockCenterZ, -Math.PI / 2);
        }
      }
    }

    // 3. Extra moving/parked vehicles along outer perimeter avenues
    for (let i = 0; i < 18; i++) {
      const rx = (Math.random() - 0.5) * (CITY_BOUNDS.maxX * 1.5);
      const rz = (Math.random() - 0.5) * (CITY_BOUNDS.maxZ * 1.5);
      if (Math.hypot(rx, rz) > 30) {
        this.spawnItem('sedan_car', rx, rz, Math.random() < 0.5 ? 0 : Math.PI / 2);
      }
    }
  }

  private setupAIOpponents() {
    this.aiAgents = [];
    this.aiVortexes.forEach((v) => {
      this.scene.remove(v.group);
      v.dispose();
    });
    this.aiVortexes.clear();

    AI_CONFIGS.forEach((cfg, idx) => {
      // Spawn distributed across city
      const angle = (idx / AI_CONFIGS.length) * Math.PI * 2;
      const dist = 35 + Math.random() * 25;
      const x = Math.cos(angle) * dist;
      const z = Math.sin(angle) * dist;

      const agent = new AIAgent(cfg.id, cfg.name, cfg.aiPersonality, cfg.skinId, x, z);
      this.aiAgents.push(agent);

      const skin =
        AVAILABLE_SKINS.find((s) => s.id === cfg.skinId) || AVAILABLE_SKINS[1];
      const vortex = new HoleVortexMesh(skin, agent.state.radius, false, cfg.name);
      vortex.setPosition(x, z);
      this.scene.add(vortex.group);
      this.aiVortexes.set(cfg.id, vortex);
    });
  }

  private setupInputHandlers() {
    const handleKeyDown = (e: KeyboardEvent) => {
      this.keysPressed[e.code] = true;
      if (e.key) {
        this.keysPressed[e.key.toLowerCase()] = true;
      }
      if (e.code === 'Escape' || e.key === 'Escape') {
        this.togglePause();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      this.keysPressed[e.code] = false;
      if (e.key) {
        this.keysPressed[e.key.toLowerCase()] = false;
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!this.settings.mouseSteering || this.isPaused) return;
      const rect = this.container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      this.mouseScreenPos = { x: nx, y: ny };
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    this.container.addEventListener('mousemove', handleMouseMove);

    // Save cleanup references
    this.cleanupListeners = () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      this.container.removeEventListener('mousemove', handleMouseMove);
    };
  }

  private cleanupListeners: () => void = () => {};

  public setTouchInput(vx: number, vz: number) {
    this.inputVector.x = vx;
    this.inputVector.z = vz;
  }

  public togglePause(): boolean {
    if (this.isGameOver) return false;
    this.isPaused = !this.isPaused;
    if (this.isPaused) {
      soundEngine.stopAmbientHum();
    } else {
      soundEngine.startAmbientHum();
      this.lastFrameTime = performance.now();
    }
    if (this.callbacks.onPauseToggle) {
      this.callbacks.onPauseToggle(this.isPaused);
    }
    return this.isPaused;
  }

  public getIsPaused(): boolean {
    return this.isPaused;
  }

  public restartMatch() {
    this.isGameOver = false;
    this.isPaused = false;
    this.matchTimer = this.matchDuration;

    // Reset player
    this.playerState.position.x = 0;
    this.playerState.position.z = 0;
    this.playerState.velocity.x = 0;
    this.playerState.velocity.z = 0;
    this.playerState.radius = INITIAL_HOLE_RADIUS;
    this.playerState.score = 0;
    this.playerState.objectsEaten = 0;
    this.playerState.tier = 1;
    this.playerState.isRespawning = false;
    this.playerVortex.setTargetRadius(INITIAL_HOLE_RADIUS);
    this.playerVortex.setPosition(0, 0);

    // Repopulate city props
    this.populateCityProps();

    // Reset AI
    if (this.mode !== 'practice') {
      this.setupAIOpponents();
    }

    this.callbacks.onScoreUpdate(0, INITIAL_HOLE_RADIUS, 1);
    this.callbacks.onTimeUpdate(this.matchTimer);
    soundEngine.startAmbientHum();
    soundEngine.playCountdownBeep(true);
    this.lastFrameTime = performance.now();
  }

  // Main Per-Frame Game Tick
  private tick() {
    if (this.settings.fpsLimit === 30) {
      const now = performance.now();
      if (now - this.lastFrameTime < 32) {
        this.animFrameId = requestAnimationFrame(this.tick);
        return;
      }
    }

    if (this.isSoftwareGl) {
      this.renderFrame();
      this.afterDraw(() => {
        this.animFrameId = requestAnimationFrame(this.tick);
      });
    } else {
      this.renderFrame();
      this.animFrameId = requestAnimationFrame(this.tick);
    }
  }

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        window.setTimeout(cb, 80);
      }
    };
    window.setTimeout(poll, 5);
  }

  private renderFrame() {
    const now = performance.now();
    const rawDelta = Math.min(0.1, (now - this.lastFrameTime) / 1000);
    this.lastFrameTime = now;

    // Clamp delta to prevent physics explosion if tab was backgrounded
    const delta = Math.min(0.08, rawDelta);
    const elapsedTime = now / 1000;

    // Diagnostics / FPS computation
    this.frameCount++;
    this.fpsTimer += rawDelta;
    if (this.fpsTimer >= 0.5) {
      this.lastFps = Math.round(this.frameCount / this.fpsTimer);
      this.frameCount = 0;
      this.fpsTimer = 0;
      this.callbacks.onFpsUpdate(
        this.lastFps,
        this.renderer.info.render.calls,
        this.activeItems.size
      );
    }

    if (!this.isPaused && !this.isGameOver) {
      // 1. Update Match Timer (Classic Mode vs Endless / Practice)
      if (this.mode === 'classic') {
        this.matchTimer -= delta;
        this.callbacks.onTimeUpdate(Math.max(0, this.matchTimer));
        if (this.matchTimer <= 0) {
          this.endMatch();
          return;
        }
      } else {
        this.elapsedMatchTime += delta;
        this.callbacks.onTimeUpdate(this.elapsedMatchTime);
      }

      // 1b. Prop Respawn for continuous gameplay
      this.propRespawnTimer += delta;
      if (this.propRespawnTimer >= 3.0) {
        this.propRespawnTimer = 0;
        this.respawnPropsIfNeeded();
      }

      // 2. Process Player Movement
      this.updatePlayerMovement(delta);

      // 3. Process AI Opponents
      const allCompetitors = [
        this.playerState,
        ...this.aiAgents.map((a) => a.state),
      ];

      for (const ai of this.aiAgents) {
        ai.update(delta, this.spatialGrid, allCompetitors);
        const vortex = this.aiVortexes.get(ai.state.id);
        if (vortex) {
          vortex.setPosition(ai.state.position.x, ai.state.position.z);
          vortex.setTargetRadius(ai.state.radius);
          vortex.setVisible(!ai.state.isRespawning);
          vortex.update(delta, elapsedTime);
        }
      }

      // 4. Update Hole Vortexes
      this.playerVortex.setPosition(this.playerState.position.x, this.playerState.position.z);
      this.playerVortex.setTargetRadius(this.playerState.radius);
      this.playerVortex.update(delta, elapsedTime);

      // 5. Check Object Consumption for all Holes
      this.checkConsumptionForCompetitor(this.playerState, true);
      for (const ai of this.aiAgents) {
        if (!ai.state.isRespawning) {
          this.checkConsumptionForCompetitor(ai.state, false);
        }
      }

      // 6. Check Hole vs Hole Predator Mechanics
      this.checkHoleVsHoleCollisions();

      // 7. Update Falling & Sinking Object Animations
      this.updateFallingObjects(delta);

      // 8. Update Leaderboard
      this.broadcastLeaderboard();

      // 9. Update camera follow with smooth spring damping
      this.updateCameraFollow(delta);

      // 10. Update audio ambient hum
      soundEngine.updateAmbientForRadius(this.playerState.radius);
    }

    // Render Scene
    this.renderer.render(this.scene, this.camera);
  }

  private updatePlayerMovement(delta: number) {
    let moveX = 0;
    let moveZ = 0;

    // Keyboard Input (supports WASD, Arrow keys, uppercase/lowercase)
    if (this.keysPressed['KeyW'] || this.keysPressed['ArrowUp'] || this.keysPressed['w'] || this.keysPressed['W']) moveZ -= 1;
    if (this.keysPressed['KeyS'] || this.keysPressed['ArrowDown'] || this.keysPressed['s'] || this.keysPressed['S']) moveZ += 1;
    if (this.keysPressed['KeyA'] || this.keysPressed['ArrowLeft'] || this.keysPressed['a'] || this.keysPressed['A']) moveX -= 1;
    if (this.keysPressed['KeyD'] || this.keysPressed['ArrowRight'] || this.keysPressed['d'] || this.keysPressed['D']) moveX += 1;

    // Touch joystick override
    if (this.inputVector.x !== 0 || this.inputVector.z !== 0) {
      moveX = this.inputVector.x;
      moveZ = this.inputVector.z;
    }

    // Mouse Steering
    if (this.settings.mouseSteering && this.mouseScreenPos) {
      moveX = this.mouseScreenPos.x * this.settings.mouseSensitivity;
      moveZ = -this.mouseScreenPos.y * this.settings.mouseSensitivity;
    }

    // Normalize diagonal velocity
    const len = Math.sqrt(moveX * moveX + moveZ * moveZ);
    if (len > 0.05) {
      const normX = moveX / len;
      const normZ = moveZ / len;

      // Speed scales gracefully: bigger holes have powerful momentum
      const maxSpeed = BASE_PLAYER_SPEED * (1.0 + Math.min(0.25, this.playerState.radius * 0.02));
      const targetVx = normX * maxSpeed;
      const targetVz = normZ * maxSpeed;

      // Smooth acceleration
      this.playerState.velocity.x += (targetVx - this.playerState.velocity.x) * Math.min(1.0, delta * 8.0);
      this.playerState.velocity.z += (targetVz - this.playerState.velocity.z) * Math.min(1.0, delta * 8.0);
    } else {
      // Friction / deceleration
      this.playerState.velocity.x *= Math.max(0, 1.0 - delta * 9.0);
      this.playerState.velocity.z *= Math.max(0, 1.0 - delta * 9.0);
    }

    // Apply velocity
    this.playerState.position.x += this.playerState.velocity.x * delta;
    this.playerState.position.z += this.playerState.velocity.z * delta;

    // Boundary constraints
    this.playerState.position.x = Math.max(
      CITY_BOUNDS.minX,
      Math.min(CITY_BOUNDS.maxX, this.playerState.position.x)
    );
    this.playerState.position.z = Math.max(
      CITY_BOUNDS.minZ,
      Math.min(CITY_BOUNDS.maxZ, this.playerState.position.z)
    );
  }

  private checkConsumptionForCompetitor(comp: CompetitorState, isPlayer: boolean) {
    const candidates = this.spatialGrid.queryRadius(
      comp.position.x,
      comp.position.z,
      comp.radius * 1.35
    );

    for (const item of candidates) {
      if (item.isFalling) continue;

      // Distance check
      const dx = item.x - comp.position.x;
      const dz = item.z - comp.position.z;
      const dist = Math.sqrt(dx * dx + dz * dz);

      // Hole must satisfy object required radius
      if (comp.radius >= item.requiredRadius) {
        // Must be sufficiently inside hole boundary
        const allowedThreshold = Math.max(0.6, comp.radius * 0.95);
        if (dist <= allowedThreshold) {
          // Trigger falling animation!
          item.isFalling = true;
          item.consumedBy = comp.id;
          item.fallProgress = 0;
          item.initialY = item.y;

          // Remove from spatial grid immediately so other holes don't double-eat
          this.spatialGrid.remove(item.id);

          // Growth & score calculation
          comp.score += item.scoreValue;
          comp.objectsEaten += 1;

          // Non-linear diminishing growth formula so hole progression feels rewarding
          const growthFactor = 1.0 / (1.0 + comp.radius * 0.14);
          const oldRadius = comp.radius;
          comp.radius = Math.min(14.0, comp.radius + item.growthValue * growthFactor);

          // Determine tier level
          const oldTier = comp.tier;
          comp.tier =
            comp.radius >= 7.5
              ? 5
              : comp.radius >= 4.5
              ? 4
              : comp.radius >= 2.8
              ? 3
              : comp.radius >= 1.8
              ? 2
              : 1;

          if (isPlayer) {
            soundEngine.playConsumeSound(item.tier, true);
            this.callbacks.onScoreUpdate(comp.score, comp.radius, comp.tier);

            if (comp.tier > oldTier) {
              soundEngine.playTierUpSound();
              this.callbacks.onFeedMessage(`TIER UP! Reached Tier ${comp.tier}`, '#f59e0b');
            }

            // Big object eat notification
            if (item.tier >= 3) {
              const def = OBJECT_CATALOG[item.typeId];
              this.callbacks.onFeedMessage(
                `Ate ${def?.name || 'Object'} (+${item.scoreValue} pts)`,
                item.tier >= 4 ? '#ec4899' : '#06b6d4'
              );
            }
          } else {
            // AI eating sound at lower volume if close to player
            const pDist = Math.hypot(
              comp.position.x - this.playerState.position.x,
              comp.position.z - this.playerState.position.z
            );
            if (pDist < 25) {
              soundEngine.playConsumeSound(item.tier, false);
            }
          }
        }
      }
    }
  }

  private checkHoleVsHoleCollisions() {
    const all = [this.playerState, ...this.aiAgents.map((a) => a.state)];

    for (let i = 0; i < all.length; i++) {
      const hunter = all[i];
      if (hunter.isRespawning) continue;

      for (let j = 0; j < all.length; j++) {
        if (i === j) continue;
        const prey = all[j];
        if (prey.isRespawning) continue;

        // Hunter must be >= 25% larger than prey
        if (hunter.radius >= prey.radius * 1.25) {
          const dx = prey.position.x - hunter.position.x;
          const dz = prey.position.z - hunter.position.z;
          const dist = Math.sqrt(dx * dx + dz * dz);

          if (dist <= hunter.radius * 0.75) {
            // Predator consumes prey hole!
            prey.isRespawning = true;
            prey.respawnTimer = 4.0;
            hunter.score += 1000;
            hunter.radius = Math.min(14.0, hunter.radius + 0.6);

            soundEngine.playHoleEatenSound();

            if (hunter.id === 'player') {
              this.callbacks.onFeedMessage(
                `CONSUMED ${prey.name}! (+1000 pts)`,
                '#ef4444'
              );
              this.callbacks.onScoreUpdate(hunter.score, hunter.radius, hunter.tier);
            } else if (prey.id === 'player') {
              this.callbacks.onFeedMessage(
                `Consumed by ${hunter.name}! Respawning...`,
                '#e11d48'
              );
              // Respawn player
              this.playerState.position.x = (Math.random() - 0.5) * 60;
              this.playerState.position.z = (Math.random() - 0.5) * 60;
              this.playerState.radius = Math.max(1.15, this.playerState.radius * 0.75);
              this.playerState.isRespawning = false;
            }
          }
        }
      }
    }
  }

  private updateFallingObjects(delta: number) {
    const toRemove: number[] = [];

    this.activeItems.forEach((item) => {
      if (!item.isFalling) return;

      const mesh = this.objectMeshes.get(item.id);
      if (!mesh) return;

      item.fallProgress += delta * 2.8; // finish fall in ~0.35s

      // Find consumer hole position
      let holeX = item.x;
      let holeZ = item.z;
      if (item.consumedBy === 'player') {
        holeX = this.playerState.position.x;
        holeZ = this.playerState.position.z;
      } else if (item.consumedBy) {
        const ai = this.aiAgents.find((a) => a.state.id === item.consumedBy);
        if (ai) {
          holeX = ai.state.position.x;
          holeZ = ai.state.position.z;
        }
      }

      // Spiral suction towards hole center
      const t = Math.min(1.0, item.fallProgress);
      const easeT = t * t;

      mesh.position.x = THREE.MathUtils.lerp(item.x, holeX, easeT);
      mesh.position.z = THREE.MathUtils.lerp(item.z, holeZ, easeT);
      mesh.position.y = -easeT * 3.5; // plunge downward below ground

      // Rotate into the vortex
      mesh.rotation.y += delta * 12.0;
      mesh.rotation.x += delta * 4.0;

      // Shrink scale
      const s = Math.max(0.01, 1.0 - t);
      mesh.scale.set(s, s, s);

      if (item.fallProgress >= 1.0) {
        toRemove.push(item.id);
      }
    });

    for (const id of toRemove) {
      const mesh = this.objectMeshes.get(id);
      if (mesh) {
        this.scene.remove(mesh);
        mesh.traverse((child) => {
          if (child instanceof THREE.Mesh) {
            child.geometry.dispose();
          }
        });
        this.objectMeshes.delete(id);
      }
      this.activeItems.delete(id);
    }
  }

  private updateCameraFollow(delta: number) {
    // Dynamic camera height based on hole radius
    // When radius is 1.15 -> height is ~24, distance is ~22
    // When radius is 10.0 -> height expands smoothly to ~70
    const targetHeight = 20 + this.playerState.radius * 4.2;
    const targetDist = 18 + this.playerState.radius * 3.8;

    const targetCamX = this.playerState.position.x;
    const targetCamY = targetHeight;
    const targetCamZ = this.playerState.position.z + targetDist;

    this.camera.position.x = THREE.MathUtils.damp(
      this.camera.position.x,
      targetCamX,
      6.0,
      delta
    );
    this.camera.position.y = THREE.MathUtils.damp(
      this.camera.position.y,
      targetCamY,
      5.0,
      delta
    );
    this.camera.position.z = THREE.MathUtils.damp(
      this.camera.position.z,
      targetCamZ,
      6.0,
      delta
    );

    this.camera.lookAt(
      this.playerState.position.x,
      0,
      this.playerState.position.z - this.playerState.radius * 0.4
    );
  }

  private broadcastLeaderboard() {
    const list = [
      {
        id: this.playerState.id,
        name: this.playerState.name,
        isPlayer: true,
        score: this.playerState.score,
        radius: this.playerState.radius,
        tier: this.playerState.tier,
        rank: 1,
      },
      ...this.aiAgents.map((a) => ({
        id: a.state.id,
        name: a.state.name,
        isPlayer: false,
        score: a.state.score,
        radius: a.state.radius,
        tier: a.state.tier,
        rank: 1,
      })),
    ];

    list.sort((a, b) => b.score - a.score);
    list.forEach((item, idx) => {
      item.rank = idx + 1;
    });

    this.callbacks.onLeaderboardUpdate(list);

    if (this.callbacks.onPositionsUpdate) {
      this.callbacks.onPositionsUpdate(
        { x: this.playerState.position.x, z: this.playerState.position.z },
        this.aiAgents.map((a) => ({
          x: a.state.position.x,
          z: a.state.position.z,
          isPlayer: false,
          radius: a.state.radius,
        }))
      );
    }
  }

  private endMatch() {
    this.isGameOver = true;
    soundEngine.stopAmbientHum();
    soundEngine.playCountdownBeep(true);

    const list = [
      {
        name: this.playerState.name,
        isPlayer: true,
        score: this.playerState.score,
        radius: this.playerState.radius,
        objectsEaten: this.playerState.objectsEaten,
      },
      ...this.aiAgents.map((a) => ({
        name: a.state.name,
        isPlayer: false,
        score: a.state.score,
        radius: a.state.radius,
        objectsEaten: a.state.objectsEaten,
      })),
    ];
    list.sort((a, b) => b.score - a.score);
    const playerRank = list.findIndex((i) => i.isPlayer) + 1;

    const result: MatchResult = {
      mode: this.mode,
      score: this.playerState.score,
      rank: playerRank,
      totalCompetitors: list.length,
      objectsEaten: this.playerState.objectsEaten,
      maxRadius: this.playerState.radius,
      matchDuration: this.matchDuration,
      leaderboard: list,
    };

    this.callbacks.onMatchComplete(result);
  }

  public applySettings(newSettings: GameSettings) {
    this.settings = newSettings;
    const isLow = newSettings.graphicsQuality === 'low' || this.isSoftwareGl;
    this.renderer.setPixelRatio(
      isLow ? 1 : Math.min(window.devicePixelRatio, newSettings.renderScale)
    );
    this.renderer.shadowMap.enabled = !isLow;
    this.renderer.shadowMap.needsUpdate = true;
  }

  public updateSkin(skinId: string) {
    const skin = AVAILABLE_SKINS.find((s) => s.id === skinId);
    if (!skin) return;
    this.playerState.skinId = skinId;
    this.scene.remove(this.playerVortex.group);
    this.playerVortex.dispose();

    this.playerVortex = new HoleVortexMesh(skin, this.playerState.radius, true, 'YOU');
    this.playerVortex.setPosition(this.playerState.position.x, this.playerState.position.z);
    this.scene.add(this.playerVortex.group);
  }

  public resize(width: number, height: number) {
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  public dispose() {
    cancelAnimationFrame(this.animFrameId);
    this.cleanupListeners();
    soundEngine.stopAmbientHum();

    this.playerVortex.dispose();
    this.aiVortexes.forEach((v) => v.dispose());
    this.objectMeshes.forEach((m) => {
      m.traverse((c) => {
        if (c instanceof THREE.Mesh) c.geometry.dispose();
      });
    });

    this.renderer.dispose();
    if (this.container.contains(this.renderer.domElement)) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
