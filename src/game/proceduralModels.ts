import * as THREE from 'three';

/**
 * Procedural low-poly 3D models for VOID CITY.
 * Built using composite Three.js groups (3-12 parts) with bottom-center pivots (y=0).
 * Highly optimized, reusable geometries and shared materials.
 */

// Shared Materials Cache
export class MaterialPalette {
  public static roadDark = new THREE.MeshStandardMaterial({ color: 0x1f242d, roughness: 0.9, metalness: 0.1 });
  public static roadLine = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.8 });
  public static roadWhite = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.8 });
  public static sidewalk = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.95 });
  public static grassPark = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.95 });
  public static parkPath = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.9 });

  // Props & Street Materials
  public static goldCoin = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.25, metalness: 0.85 });
  public static orangeCone = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.4 });
  public static whiteStripe = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 });
  public static trashMetal = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5, metalness: 0.6 });
  public static trashGreen = new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.6 });
  public static hydrantRed = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35, metalness: 0.3 });
  public static silverMetal = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.3, metalness: 0.8 });
  public static flowerPot = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.85 });
  public static flowerPetal = new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.6 });

  // Street furniture
  public static benchWood = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.8 });
  public static benchIron = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.7 });
  public static lampPost = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3, metalness: 0.8 });
  public static lampBulb = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfde047, emissiveIntensity: 0.8, roughness: 0.2 });
  public static busGlass = new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.65, roughness: 0.1 });
  public static busFrame = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.4, metalness: 0.5 });

  // Foliage
  public static woodTrunk = new THREE.MeshStandardMaterial({ color: 0x543310, roughness: 0.9 });
  public static foliageDark = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.85 });
  public static foliageBright = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.85 });
  public static foliagePine = new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 0.9 });

  // Pedestrians
  public static skinTone = new THREE.MeshStandardMaterial({ color: 0xfcd34d, roughness: 0.6 });
  public static shirtBlue = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.7 });
  public static shirtRed = new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.7 });
  public static pantsDark = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 });

  // Vehicles
  public static carYellow = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.3, metalness: 0.4 });
  public static carRed = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.3, metalness: 0.4 });
  public static carBlue = new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.3, metalness: 0.4 });
  public static carBlack = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.35, metalness: 0.5 });
  public static carGlass = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.1, metalness: 0.8 });
  public static wheelRubber = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.9 });
  public static wheelHub = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.25, metalness: 0.9 });
  public static headlight = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.9 });
  public static taillight = new THREE.MeshStandardMaterial({ color: 0xff0000, emissive: 0xdc2626, emissiveIntensity: 0.9 });

  // Buildings
  public static houseWallCream = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.85 });
  public static houseRoofRed = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.75 });
  public static houseWoodDoor = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.8 });
  public static buildingWallTeal = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.7 });
  public static buildingWallCyan = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.6 });
  public static buildingWallViolet = new THREE.MeshStandardMaterial({ color: 0x6d28d9, roughness: 0.65 });
  public static windowGlow = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfbbf24, emissiveIntensity: 0.4, roughness: 0.2 });
  public static gasStationCanopy = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.4, metalness: 0.4 });
  public static concreteGray = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.9 });
}

// Procedural Geometry Factory
export class ModelFactory {
  // 1. Gold Coin
  public static createCoin(): THREE.Group {
    const group = new THREE.Group();
    const diskGeo = new THREE.CylinderGeometry(0.35, 0.35, 0.08, 16);
    diskGeo.rotateZ(Math.PI / 2);
    const disk = new THREE.Mesh(diskGeo, MaterialPalette.goldCoin);
    disk.position.y = 0.35;
    disk.castShadow = true;
    group.add(disk);

    // Inner star/circle embossing
    const innerGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.1, 8);
    innerGeo.rotateZ(Math.PI / 2);
    const inner = new THREE.Mesh(innerGeo, MaterialPalette.wheelHub);
    inner.position.y = 0.35;
    group.add(inner);
    return group;
  }

  // 2. Traffic Cone
  public static createTrafficCone(): THREE.Group {
    const group = new THREE.Group();
    // Base
    const baseGeo = new THREE.BoxGeometry(0.7, 0.08, 0.7);
    const base = new THREE.Mesh(baseGeo, MaterialPalette.orangeCone);
    base.position.y = 0.04;
    group.add(base);

    // Cone body
    const coneGeo = new THREE.ConeGeometry(0.28, 0.75, 12);
    const cone = new THREE.Mesh(coneGeo, MaterialPalette.orangeCone);
    cone.position.y = 0.42;
    cone.castShadow = true;
    group.add(cone);

    // White reflective stripe ring
    const stripeGeo = new THREE.CylinderGeometry(0.19, 0.22, 0.16, 12);
    const stripe = new THREE.Mesh(stripeGeo, MaterialPalette.whiteStripe);
    stripe.position.y = 0.38;
    group.add(stripe);
    return group;
  }

  // 3. Trash Bin
  public static createTrashCan(): THREE.Group {
    const group = new THREE.Group();
    // Cylindrical container
    const binGeo = new THREE.CylinderGeometry(0.38, 0.32, 0.95, 14);
    const bin = new THREE.Mesh(binGeo, MaterialPalette.trashGreen);
    bin.position.y = 0.475;
    bin.castShadow = true;
    group.add(bin);

    // Lid
    const lidGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.12, 14);
    const lid = new THREE.Mesh(lidGeo, MaterialPalette.trashMetal);
    lid.position.y = 0.98;
    group.add(lid);

    // Handle
    const handleGeo = new THREE.BoxGeometry(0.18, 0.06, 0.06);
    const handle = new THREE.Mesh(handleGeo, MaterialPalette.silverMetal);
    handle.position.y = 1.07;
    group.add(handle);
    return group;
  }

  // 4. Fire Hydrant
  public static createFireHydrant(): THREE.Group {
    const group = new THREE.Group();
    // Base flange
    const baseGeo = new THREE.CylinderGeometry(0.3, 0.35, 0.15, 12);
    const base = new THREE.Mesh(baseGeo, MaterialPalette.silverMetal);
    base.position.y = 0.075;
    group.add(base);

    // Body
    const bodyGeo = new THREE.CylinderGeometry(0.22, 0.25, 0.65, 12);
    const body = new THREE.Mesh(bodyGeo, MaterialPalette.hydrantRed);
    body.position.y = 0.45;
    body.castShadow = true;
    group.add(body);

    // Top Dome
    const domeGeo = new THREE.SphereGeometry(0.22, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2);
    const dome = new THREE.Mesh(domeGeo, MaterialPalette.hydrantRed);
    dome.position.y = 0.77;
    group.add(dome);

    // Side nozzle ports
    const nozzleGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.6, 8);
    nozzleGeo.rotateZ(Math.PI / 2);
    const nozzle = new THREE.Mesh(nozzleGeo, MaterialPalette.silverMetal);
    nozzle.position.y = 0.55;
    group.add(nozzle);
    return group;
  }

  // 5. Flower Pot
  public static createFlowerPot(): THREE.Group {
    const group = new THREE.Group();
    // Pot
    const potGeo = new THREE.CylinderGeometry(0.4, 0.28, 0.55, 12);
    const pot = new THREE.Mesh(potGeo, MaterialPalette.flowerPot);
    pot.position.y = 0.275;
    pot.castShadow = true;
    group.add(pot);

    // Soil & Bush
    const bushGeo = new THREE.SphereGeometry(0.38, 8, 8);
    const bush = new THREE.Mesh(bushGeo, MaterialPalette.foliageBright);
    bush.position.y = 0.6;
    group.add(bush);

    // Flowers
    for (let i = 0; i < 4; i++) {
      const angle = (i * Math.PI) / 2;
      const flowerGeo = new THREE.SphereGeometry(0.09, 6, 6);
      const flower = new THREE.Mesh(flowerGeo, MaterialPalette.flowerPetal);
      flower.position.set(Math.cos(angle) * 0.25, 0.75, Math.sin(angle) * 0.25);
      group.add(flower);
    }
    return group;
  }

  // 6. Park Bench
  public static createParkBench(): THREE.Group {
    const group = new THREE.Group();
    // Legs
    const legGeo = new THREE.BoxGeometry(0.1, 0.45, 0.7);
    const legL = new THREE.Mesh(legGeo, MaterialPalette.benchIron);
    legL.position.set(-0.7, 0.225, 0);
    const legR = new THREE.Mesh(legGeo, MaterialPalette.benchIron);
    legR.position.set(0.7, 0.225, 0);
    group.add(legL, legR);

    // Wooden Slats (Seat)
    for (let i = 0; i < 3; i++) {
      const slatGeo = new THREE.BoxGeometry(1.6, 0.06, 0.16);
      const slat = new THREE.Mesh(slatGeo, MaterialPalette.benchWood);
      slat.position.set(0, 0.45, -0.2 + i * 0.2);
      slat.castShadow = true;
      group.add(slat);
    }

    // Backrest Slats
    for (let i = 0; i < 2; i++) {
      const backGeo = new THREE.BoxGeometry(1.6, 0.14, 0.05);
      const back = new THREE.Mesh(backGeo, MaterialPalette.benchWood);
      back.position.set(0, 0.68 + i * 0.18, -0.32);
      group.add(back);
    }
    return group;
  }

  // 7. Pedestrian (Low-poly Stylized Walker)
  public static createPedestrian(shirtColor: THREE.Material = MaterialPalette.shirtBlue): THREE.Group {
    const group = new THREE.Group();
    // Legs
    const legL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.65, 0.16), MaterialPalette.pantsDark);
    legL.position.set(-0.12, 0.325, 0);
    const legR = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.65, 0.16), MaterialPalette.pantsDark);
    legR.position.set(0.12, 0.325, 0);
    group.add(legL, legR);

    // Torso / Shirt
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.55, 0.26), shirtColor);
    torso.position.y = 0.925;
    torso.castShadow = true;
    group.add(torso);

    // Head
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.28, 0.26), MaterialPalette.skinTone);
    head.position.y = 1.34;
    group.add(head);

    // Hair / Cap
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 0.3), MaterialPalette.shirtRed);
    cap.position.y = 1.5;
    group.add(cap);
    return group;
  }

  // 8. Modern Street Lamp
  public static createStreetLamp(): THREE.Group {
    const group = new THREE.Group();
    // Base
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 0.35, 8), MaterialPalette.lampPost);
    base.position.y = 0.175;
    group.add(base);

    // Pole
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 3.4, 8), MaterialPalette.lampPost);
    pole.position.y = 1.9;
    pole.castShadow = true;
    group.add(pole);

    // Arm
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.08, 0.08), MaterialPalette.lampPost);
    arm.position.set(0.35, 3.55, 0);
    group.add(arm);

    // Light Hood & Bulb
    const hood = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.08, 0.25), MaterialPalette.lampPost);
    hood.position.set(0.7, 3.55, 0);
    const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.06, 0.2), MaterialPalette.lampBulb);
    bulb.position.set(0.7, 3.49, 0);
    group.add(hood, bulb);
    return group;
  }

  // 9. Small Pine / Oak Tree
  public static createSmallTree(): THREE.Group {
    const group = new THREE.Group();
    // Trunk
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.25, 1.2, 8), MaterialPalette.woodTrunk);
    trunk.position.y = 0.6;
    trunk.castShadow = true;
    group.add(trunk);

    // Tiered Pine Foliage
    const cone1 = new THREE.Mesh(new THREE.ConeGeometry(1.2, 1.2, 8), MaterialPalette.foliagePine);
    cone1.position.y = 1.6;
    cone1.castShadow = true;

    const cone2 = new THREE.Mesh(new THREE.ConeGeometry(0.95, 1.1, 8), MaterialPalette.foliagePine);
    cone2.position.y = 2.3;

    const cone3 = new THREE.Mesh(new THREE.ConeGeometry(0.65, 0.9, 8), MaterialPalette.foliageBright);
    cone3.position.y = 2.9;

    group.add(cone1, cone2, cone3);
    return group;
  }

  // 10. Large Oak Tree
  public static createLargeOakTree(): THREE.Group {
    const group = new THREE.Group();
    // Heavy Trunk
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.5, 2.0, 8), MaterialPalette.woodTrunk);
    trunk.position.y = 1.0;
    trunk.castShadow = true;
    group.add(trunk);

    // Multi-puff canopy
    const canopyMain = new THREE.Mesh(new THREE.DodecahedronGeometry(1.6, 1), MaterialPalette.foliageDark);
    canopyMain.position.y = 3.2;
    canopyMain.castShadow = true;
    group.add(canopyMain);

    const canopyPuff1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.1, 1), MaterialPalette.foliageBright);
    canopyPuff1.position.set(0.8, 2.8, 0.4);
    group.add(canopyPuff1);

    const canopyPuff2 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.0, 1), MaterialPalette.foliageBright);
    canopyPuff2.position.set(-0.7, 3.4, -0.5);
    group.add(canopyPuff2);
    return group;
  }

  // 11. Bus Shelter
  public static createBusShelter(): THREE.Group {
    const group = new THREE.Group();
    // Metal base/curb
    const base = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.1, 1.4), MaterialPalette.concreteGray);
    base.position.y = 0.05;
    group.add(base);

    // Frame pillars
    for (const [x, z] of [[-1.1, -0.6], [1.1, -0.6], [-1.1, 0.6], [1.1, 0.6]]) {
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.2, 6), MaterialPalette.busFrame);
      pillar.position.set(x, 1.15, z);
      group.add(pillar);
    }

    // Glass back panel
    const glass = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.8, 0.06), MaterialPalette.busGlass);
    glass.position.set(0, 1.1, -0.6);
    group.add(glass);

    // Roof
    const roof = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.12, 1.6), MaterialPalette.busFrame);
    roof.position.y = 2.3;
    roof.castShadow = true;
    group.add(roof);
    return group;
  }

  // 12. Motorcycle
  public static createMotorcycle(): THREE.Group {
    const group = new THREE.Group();
    // Wheels
    const wheelGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.14, 12);
    wheelGeo.rotateZ(Math.PI / 2);
    const wheelF = new THREE.Mesh(wheelGeo, MaterialPalette.wheelRubber);
    wheelF.position.set(0, 0.3, 0.7);
    const wheelR = new THREE.Mesh(wheelGeo, MaterialPalette.wheelRubber);
    wheelR.position.set(0, 0.3, -0.7);
    group.add(wheelF, wheelR);

    // Chassis & Engine
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.45, 1.1), MaterialPalette.carRed);
    body.position.set(0, 0.55, 0);
    body.castShadow = true;
    group.add(body);

    // Seat
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.1, 0.5), MaterialPalette.carBlack);
    seat.position.set(0, 0.8, -0.2);
    group.add(seat);

    // Handlebars
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.06, 0.06), MaterialPalette.silverMetal);
    bar.position.set(0, 0.95, 0.45);
    group.add(bar);
    return group;
  }

  // 13. Sedan Car
  public static createSedanCar(bodyMat: THREE.Material = MaterialPalette.carYellow): THREE.Group {
    const group = new THREE.Group();
    // Wheels (4)
    const wheelGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.2, 12);
    wheelGeo.rotateZ(Math.PI / 2);
    for (const [x, z] of [[-0.85, 1.0], [0.85, 1.0], [-0.85, -1.0], [0.85, -1.0]]) {
      const wheel = new THREE.Mesh(wheelGeo, MaterialPalette.wheelRubber);
      wheel.position.set(x, 0.32, z);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.22, 8), MaterialPalette.wheelHub);
      hub.rotation.z = Math.PI / 2;
      wheel.add(hub);
      group.add(wheel);
    }

    // Lower Chassis
    const lowerBody = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.5, 3.4), bodyMat);
    lowerBody.position.y = 0.55;
    lowerBody.castShadow = true;
    group.add(lowerBody);

    // Cabin / Roof
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.48, 1.8), MaterialPalette.carGlass);
    cabin.position.set(0, 0.98, -0.15);
    group.add(cabin);

    // Headlights & Taillights
    const hlL = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.12, 0.05), MaterialPalette.headlight);
    hlL.position.set(-0.55, 0.55, 1.71);
    const hlR = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.12, 0.05), MaterialPalette.headlight);
    hlR.position.set(0.55, 0.55, 1.71);
    const tlL = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.12, 0.05), MaterialPalette.taillight);
    tlL.position.set(-0.55, 0.55, -1.71);
    const tlR = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.12, 0.05), MaterialPalette.taillight);
    tlR.position.set(0.55, 0.55, -1.71);
    group.add(hlL, hlR, tlL, tlR);
    return group;
  }

  // 14. Pickup Truck
  public static createPickupTruck(): THREE.Group {
    const group = new THREE.Group();
    // 4 Wheels
    const wheelGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.25, 12);
    wheelGeo.rotateZ(Math.PI / 2);
    for (const [x, z] of [[-0.95, 1.2], [0.95, 1.2], [-0.95, -1.1], [0.95, -1.1]]) {
      const wheel = new THREE.Mesh(wheelGeo, MaterialPalette.wheelRubber);
      wheel.position.set(x, 0.38, z);
      group.add(wheel);
    }

    // Front Cab
    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.95, 1.8), MaterialPalette.carBlue);
    cab.position.set(0, 0.9, 0.8);
    cab.castShadow = true;
    group.add(cab);

    // Windshield
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.45, 0.05), MaterialPalette.carGlass);
    windshield.position.set(0, 1.05, 1.71);
    group.add(windshield);

    // Bed (Rear)
    const bed = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.55, 1.8), MaterialPalette.carBlue);
    bed.position.set(0, 0.7, -0.9);
    bed.castShadow = true;
    group.add(bed);
    return group;
  }

  // 15. City Bus
  public static createCityBus(): THREE.Group {
    const group = new THREE.Group();
    // Wheels (6 wheels for heavy bus)
    const wheelGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.25, 12);
    wheelGeo.rotateZ(Math.PI / 2);
    for (const [x, z] of [[-1.1, 2.3], [1.1, 2.3], [-1.1, -1.2], [1.1, -1.2], [-1.1, -2.4], [1.1, -2.4]]) {
      const wheel = new THREE.Mesh(wheelGeo, MaterialPalette.wheelRubber);
      wheel.position.set(x, 0.42, z);
      group.add(wheel);
    }

    // Bus Body
    const busBody = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.9, 6.2), MaterialPalette.carYellow);
    busBody.position.y = 1.45;
    busBody.castShadow = true;
    group.add(busBody);

    // Windows Band (Long strip)
    const winStrip = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.65, 5.2), MaterialPalette.carGlass);
    winStrip.position.y = 1.65;
    group.add(winStrip);

    // Roof Air Con / Vent Units
    const acUnit = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.25, 1.8), MaterialPalette.whiteStripe);
    acUnit.position.set(0, 2.5, 0);
    group.add(acUnit);
    return group;
  }

  // 16. Food Kiosk
  public static createFoodKiosk(): THREE.Group {
    const group = new THREE.Group();
    // Booth
    const booth = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.8, 1.8), MaterialPalette.carRed);
    booth.position.y = 0.9;
    booth.castShadow = true;
    group.add(booth);

    // Striped Awning
    const awning = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.15, 2.0), MaterialPalette.whiteStripe);
    awning.position.y = 1.9;
    group.add(awning);

    // Counter opening
    const counter = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.6, 0.3), MaterialPalette.woodTrunk);
    counter.position.set(0, 0.7, 0.9);
    group.add(counter);
    return group;
  }

  // 17. Suburban Town House
  public static createTownHouse(): THREE.Group {
    const group = new THREE.Group();
    // Ground floor & 2nd floor walls
    const walls = new THREE.Mesh(new THREE.BoxGeometry(4.2, 3.4, 4.0), MaterialPalette.houseWallCream);
    walls.position.y = 1.7;
    walls.castShadow = true;
    group.add(walls);

    // Gabled Roof
    const roofGeo = new THREE.ConeGeometry(3.3, 1.6, 4);
    roofGeo.rotateY(Math.PI / 4);
    const roof = new THREE.Mesh(roofGeo, MaterialPalette.houseRoofRed);
    roof.position.y = 4.2;
    roof.castShadow = true;
    group.add(roof);

    // Door
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.4, 0.1), MaterialPalette.houseWoodDoor);
    door.position.set(0, 0.7, 2.05);
    group.add(door);

    // Windows (Glowing)
    for (const [x, y] of [[-1.2, 2.2], [1.2, 2.2], [-1.2, 0.9], [1.2, 0.9]]) {
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.7, 0.1), MaterialPalette.windowGlow);
      win.position.set(x, y, 2.05);
      group.add(win);
    }

    // Chimney
    const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.2, 0.5), MaterialPalette.concreteGray);
    chimney.position.set(1.2, 4.4, -0.6);
    group.add(chimney);
    return group;
  }

  // 18. Commercial Gas Station
  public static createGasStation(): THREE.Group {
    const group = new THREE.Group();
    // Canopy Columns (4)
    for (const [x, z] of [[-2.2, -1.8], [2.2, -1.8], [-2.2, 1.8], [2.2, 1.8]]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 3.6, 8), MaterialPalette.silverMetal);
      col.position.set(x, 1.8, z);
      group.add(col);
    }

    // Big Orange Canopy Roof
    const roof = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.45, 4.6), MaterialPalette.gasStationCanopy);
    roof.position.y = 3.8;
    roof.castShadow = true;
    group.add(roof);

    // Fuel Pumps (2)
    for (const x of [-1.1, 1.1]) {
      const pump = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.3, 0.5), MaterialPalette.hydrantRed);
      pump.position.set(x, 0.65, 0);
      group.add(pump);
    }
    return group;
  }

  // 19. Multi-Story Apartment Complex
  public static createApartmentComplex(): THREE.Group {
    const group = new THREE.Group();
    // Concrete Tower Body
    const body = new THREE.Mesh(new THREE.BoxGeometry(5.8, 8.5, 5.8), MaterialPalette.buildingWallTeal);
    body.position.y = 4.25;
    body.castShadow = true;
    group.add(body);

    // Grid of glowing windows
    const winGeo = new THREE.BoxGeometry(0.65, 0.8, 0.08);
    for (let floor = 0; floor < 4; floor++) {
      const y = 1.5 + floor * 1.8;
      for (let col = -2; col <= 2; col++) {
        if (col === 0) continue; // central entry axis
        const x = col * 1.1;
        const winF = new THREE.Mesh(winGeo, MaterialPalette.windowGlow);
        winF.position.set(x, y, 2.92);
        const winB = new THREE.Mesh(winGeo, MaterialPalette.windowGlow);
        winB.position.set(x, y, -2.92);
        group.add(winF, winB);
      }
    }

    // Roof Border & Elevator Penthouse
    const roofTop = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.2, 2.0), MaterialPalette.concreteGray);
    roofTop.position.set(0, 9.1, 0);
    group.add(roofTop);
    return group;
  }

  // 20. Skyscraper Metropolis Tower
  public static createMetropolisTower(): THREE.Group {
    const group = new THREE.Group();
    // Base tier
    const baseTier = new THREE.Mesh(new THREE.BoxGeometry(7.0, 6.0, 7.0), MaterialPalette.buildingWallCyan);
    baseTier.position.y = 3.0;
    baseTier.castShadow = true;
    group.add(baseTier);

    // Mid tier (setback)
    const midTier = new THREE.Mesh(new THREE.BoxGeometry(5.4, 5.5, 5.4), MaterialPalette.buildingWallViolet);
    midTier.position.y = 8.75;
    midTier.castShadow = true;
    group.add(midTier);

    // Upper tower
    const topTier = new THREE.Mesh(new THREE.BoxGeometry(3.8, 4.5, 3.8), MaterialPalette.buildingWallCyan);
    topTier.position.y = 13.75;
    topTier.castShadow = true;
    group.add(topTier);

    // Antenna spire
    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.2, 4.0, 8), MaterialPalette.silverMetal);
    spire.position.y = 17.5;
    group.add(spire);

    // Beacon light on spire tip
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.18, 6, 6), MaterialPalette.headlight);
    beacon.position.y = 19.5;
    group.add(beacon);
    return group;
  }
}
