import * as THREE from 'three';
import { createBarrierTexture, createRoadTexture } from './textures';

export interface ScrollingSegment {
  group: THREE.Group;
  zOffset: number;
}

export function createTreeMesh(): THREE.Group {
  const group = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 });
  const leafMat1 = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.72 });
  const leafMat2 = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.68 });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 1.5, 8), trunkMat);
  trunk.position.y = 0.75;
  trunk.castShadow = true;

  const crown1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.05, 1), leafMat1);
  crown1.position.y = 2.1;
  crown1.castShadow = true;

  const crown2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.78, 1), leafMat2);
  crown2.position.set(0.32, 2.75, 0.15);
  crown2.castShadow = true;

  group.add(trunk, crown1, crown2);
  return group;
}

export function createBuildingMesh(width: number, height: number, depth: number, colorHex: number): THREE.Group {
  const group = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.78, metalness: 0.05 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.65, metalness: 0.1 });
  const windowMat = new THREE.MeshStandardMaterial({
    color: 0xbae6fd,
    emissive: 0x0284c7,
    emissiveIntensity: 0.15,
    roughness: 0.2,
    metalness: 0.35,
  });

  const body = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), wallMat);
  body.position.y = height / 2;
  body.receiveShadow = true;
  group.add(body);

  const roofTrim = new THREE.Mesh(new THREE.BoxGeometry(width + 0.3, 0.35, depth + 0.3), roofMat);
  roofTrim.position.y = height + 0.15;
  group.add(roofTrim);

  // Add front window strips facing the road
  const rows = Math.max(2, Math.floor(height / 2.6));
  const cols = Math.max(2, Math.floor(width / 2.2));
  const winW = 0.72;
  const winH = 0.95;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const wx = -width / 2 + 1.1 + c * ((width - 2.2) / Math.max(1, cols - 1));
      const wy = 1.8 + r * 2.3;
      if (wy < height - 0.9) {
        const winFront = new THREE.Mesh(new THREE.BoxGeometry(winW, winH, 0.1), windowMat);
        winFront.position.set(wx, wy, depth / 2 + 0.02);
        const winSide = new THREE.Mesh(new THREE.BoxGeometry(0.1, winH, winW), windowMat);
        winSide.position.set(width / 2 + 0.02, wy, (c - (cols - 1) / 2) * 1.8);
        const winSideL = winSide.clone();
        winSideL.position.x = -width / 2 - 0.02;
        group.add(winFront, winSide, winSideL);
      }
    }
  }

  return group;
}

export function createLampPost(): THREE.Group {
  const group = new THREE.Group();
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.38, metalness: 0.72 });
  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xfef9c3,
    emissive: 0xfde047,
    emissiveIntensity: 0.85,
    roughness: 0.2,
  });

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 4.4, 8), poleMat);
  pole.position.y = 2.2;
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.1, 0.1), poleMat);
  arm.position.set(0.42, 4.35, 0);
  const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.14, 0.24), bulbMat);
  lamp.position.set(0.82, 4.25, 0);

  group.add(pole, arm, lamp);
  return group;
}

export function setupCityLightingAndSky(scene: THREE.Scene, isSoftwareGl: boolean) {
  const skyColor = new THREE.Color(0x7dd3fc);
  scene.background = skyColor;
  scene.fog = new THREE.Fog(0xbae6fd, 32, 95);

  const hemi = new THREE.HemisphereLight(0xe0f2fe, 0x4d7c0f, 0.95);
  hemi.position.set(0, 40, 0);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfffbeb, 1.85);
  sun.position.set(14, 24, 16);
  if (!isSoftwareGl) {
    sun.castShadow = true;
    sun.shadow.mapSize.width = 2048;
    sun.shadow.mapSize.height = 2048;
    const d = 22;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 75;
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 0.02;
  }
  scene.add(sun);

  const rim = new THREE.DirectionalLight(0x93c5fd, 0.55);
  rim.position.set(-12, 10, -16);
  scene.add(rim);
}

export function createScrollingStreetSegments(maxAnisotropy = 4, segmentLength = 24, count = 6): {
  segments: ScrollingSegment[];
  roadTex: THREE.CanvasTexture;
} {
  const roadTex = createRoadTexture(maxAnisotropy);
  const barrierTex = createBarrierTexture(maxAnisotropy);

  const roadMat = new THREE.MeshStandardMaterial({ map: roadTex, roughness: 0.85, metalness: 0.05 });
  const sidewalkMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.88 });
  const grassMat = new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.92 });
  const barrierMat = new THREE.MeshStandardMaterial({ map: barrierTex, roughness: 0.5 });

  const buildingPalette = [0xf59e0b, 0xfb923c, 0x60a5fa, 0x38bdf8, 0xfbbf24, 0x94a3b8];
  const segments: ScrollingSegment[] = [];

  for (let i = 0; i < count; i++) {
    const seg = new THREE.Group();

    // Main 3-lane asphalt road (width 9.0 => lanes at -2.7, 0, +2.7)
    const road = new THREE.Mesh(new THREE.PlaneGeometry(9.2, segmentLength), roadMat);
    road.rotation.x = -Math.PI / 2;
    road.position.y = 0;
    road.receiveShadow = true;
    seg.add(road);

    // Sidewalks (+0.08 higher than road to prevent Z-fighting)
    const swGeo = new THREE.BoxGeometry(3.2, 0.16, segmentLength);
    const swLeft = new THREE.Mesh(swGeo, sidewalkMat);
    swLeft.position.set(-6.2, 0.08, 0);
    swLeft.receiveShadow = true;
    const swRight = new THREE.Mesh(swGeo, sidewalkMat);
    swRight.position.set(6.2, 0.08, 0);
    swRight.receiveShadow = true;
    seg.add(swLeft, swRight);

    // Extended green lawn terrain beyond sidewalks (no floating void!)
    const grassGeo = new THREE.PlaneGeometry(36, segmentLength);
    const grassLeft = new THREE.Mesh(grassGeo, grassMat);
    grassLeft.rotation.x = -Math.PI / 2;
    grassLeft.position.set(-25.8, -0.02, 0);
    grassLeft.receiveShadow = true;
    const grassRight = new THREE.Mesh(grassGeo, grassMat);
    grassRight.rotation.x = -Math.PI / 2;
    grassRight.position.set(25.8, -0.02, 0);
    grassRight.receiveShadow = true;
    seg.add(grassLeft, grassRight);

    // Red & white striped barriers along outer road curbs (matching Panel 3!)
    const barGeo = new THREE.BoxGeometry(0.28, 0.65, segmentLength);
    const barLeft = new THREE.Mesh(barGeo, barrierMat);
    barLeft.position.set(-4.85, 0.42, 0);
    const barRight = new THREE.Mesh(barGeo, barrierMat);
    barRight.position.set(4.85, 0.42, 0);
    seg.add(barLeft, barRight);

    // Trees & Lamp posts
    for (let t = -segmentLength / 2 + 4; t < segmentLength / 2; t += 8) {
      const treeL = createTreeMesh();
      treeL.position.set(-6.5, 0.16, t);
      const treeR = createTreeMesh();
      treeR.position.set(6.5, 0.16, t);
      seg.add(treeL, treeR);
    }

    const lampL = createLampPost();
    lampL.position.set(-5.1, 0.16, 0);
    const lampR = createLampPost();
    lampR.position.set(5.1, 0.16, 0);
    lampR.rotation.y = Math.PI;
    seg.add(lampL, lampR);

    // Buildings flanking both sides
    const b1Color = buildingPalette[i % buildingPalette.length];
    const b2Color = buildingPalette[(i + 2) % buildingPalette.length];
    const b3Color = buildingPalette[(i + 4) % buildingPalette.length];

    const bL1 = createBuildingMesh(6.5, 11 + (i % 3) * 3.5, 9.5, b1Color);
    bL1.position.set(-12.2, 0, -5.5);
    const bL2 = createBuildingMesh(6.5, 9 + ((i + 1) % 3) * 3, 9.5, b2Color);
    bL2.position.set(-12.2, 0, 6.2);

    const bR1 = createBuildingMesh(6.5, 12 + ((i + 1) % 3) * 3, 9.5, b3Color);
    bR1.position.set(12.2, 0, -5.5);
    const bR2 = createBuildingMesh(6.5, 10 + (i % 2) * 4, 9.5, b1Color);
    bR2.position.set(12.2, 0, 6.2);

    seg.add(bL1, bL2, bR1, bR2);

    const zPos = 14 - i * segmentLength;
    seg.position.z = zPos;
    segments.push({ group: seg, zOffset: zPos });
  }

  return { segments, roadTex };
}
