import * as THREE from 'three';
import { HoleSkin } from '../types/game';

/**
 * Procedural stylized 3D Black Hole with animated event horizon,
 * inner void depth disc, glowing accretion disk, particle swirl,
 * and a hovering player indicator chevron.
 */
export class HoleVortexMesh {
  public group: THREE.Group;
  private innerDisk: THREE.Mesh;
  private glowRing: THREE.Mesh;
  private outerAura: THREE.Mesh;
  private particles: THREE.Points;
  private markerGroup: THREE.Group;
  private currentRadius: number;
  private targetRadius: number;
  private isPlayer: boolean;

  constructor(skin: HoleSkin, initialRadius: number = 1.15, isPlayer: boolean = false, nameText: string = '') {
    this.currentRadius = initialRadius;
    this.targetRadius = initialRadius;
    this.isPlayer = isPlayer;
    this.group = new THREE.Group();

    // 1. Inner Black Abyss Core Disk (stands at y = 0.22 so it sits above sidewalks y=0.18)
    const innerGeo = new THREE.CircleGeometry(initialRadius * 0.94, 36);
    innerGeo.rotateX(-Math.PI / 2);
    const innerMat = new THREE.MeshBasicMaterial({
      color: 0x010204,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this.innerDisk = new THREE.Mesh(innerGeo, innerMat);
    this.innerDisk.position.y = 0.22;
    this.innerDisk.renderOrder = 10;
    this.group.add(this.innerDisk);

    // 2. Animated Accretion Glow Ring
    const ringGeo = new THREE.RingGeometry(initialRadius * 0.88, initialRadius * 1.14, 40);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(skin.rimColor),
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
    });
    this.glowRing = new THREE.Mesh(ringGeo, ringMat);
    this.glowRing.position.y = 0.23;
    this.glowRing.renderOrder = 11;
    this.group.add(this.glowRing);

    // 3. Soft Pulsing Outer Aura Ring
    const auraGeo = new THREE.RingGeometry(initialRadius * 1.12, initialRadius * 1.35, 36);
    auraGeo.rotateX(-Math.PI / 2);
    const auraMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(skin.glowColor),
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    });
    this.outerAura = new THREE.Mesh(auraGeo, auraMat);
    this.outerAura.position.y = 0.225;
    this.outerAura.renderOrder = 10;
    this.group.add(this.outerAura);

    // 4. Orbiting Cosmic Accretion Particles
    const particleCount = 36;
    const particleGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const angle = (i / particleCount) * Math.PI * 2;
      const dist = initialRadius * (0.8 + Math.random() * 0.45);
      positions[i * 3] = Math.cos(angle) * dist;
      positions[i * 3 + 1] = 0.24 + Math.random() * 0.25;
      positions[i * 3 + 2] = Math.sin(angle) * dist;
    }
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: new THREE.Color(skin.particleColor),
      size: 0.35,
      transparent: true,
      opacity: 0.9,
    });
    this.particles = new THREE.Points(particleGeo, particleMat);
    this.group.add(this.particles);

    // 5. Overhead Floating Marker (Arrow for Player, Colored Orb for AI)
    this.markerGroup = new THREE.Group();
    if (isPlayer) {
      // Inverted glowing cyan pointer cone pointing down at the hole center
      const arrowGeo = new THREE.ConeGeometry(0.35, 0.7, 4);
      arrowGeo.rotateX(Math.PI);
      const arrowMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
      const arrow = new THREE.Mesh(arrowGeo, arrowMat);
      arrow.position.y = 2.4;
      this.markerGroup.add(arrow);
    } else {
      // Subtle colored AI orb
      const orbGeo = new THREE.SphereGeometry(0.25, 8, 8);
      const orbMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(skin.rimColor) });
      const orb = new THREE.Mesh(orbGeo, orbMat);
      orb.position.y = 2.2;
      this.markerGroup.add(orb);
    }
    this.group.add(this.markerGroup);
  }

  public setTargetRadius(r: number) {
    this.targetRadius = r;
  }

  public update(delta: number, time: number) {
    // Smooth scaling
    if (Math.abs(this.currentRadius - this.targetRadius) > 0.005) {
      this.currentRadius = THREE.MathUtils.damp(this.currentRadius, this.targetRadius, 8.0, delta);
      const scale = this.currentRadius / 1.15;
      this.innerDisk.scale.set(scale, scale, scale);
      this.glowRing.scale.set(scale, scale, scale);
      this.outerAura.scale.set(scale, scale, scale);
      this.particles.scale.set(scale, scale, scale);
      this.markerGroup.position.y = Math.min(5.0, (scale - 1) * 0.4);
    }

    // Vortex Rotation
    this.glowRing.rotation.y = time * 2.8;
    this.particles.rotation.y = -time * 3.8;

    // Pulsate Aura
    const auraMat = this.outerAura.material as THREE.MeshBasicMaterial;
    auraMat.opacity = 0.35 + Math.sin(time * 5.0) * 0.15;

    // Bob overhead indicator
    this.markerGroup.position.y = Math.sin(time * 4.0) * 0.2;
  }

  public setPosition(x: number, z: number) {
    this.group.position.x = x;
    this.group.position.z = z;
  }

  public setVisible(v: boolean) {
    this.group.visible = v;
  }

  public dispose() {
    this.group.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose());
        } else {
          obj.material.dispose();
        }
      }
    });
  }
}
