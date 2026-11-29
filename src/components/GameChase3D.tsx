import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import {
  animateCharacterRun,
  createMysteryBox,
  createPoliceCar,
  createPoliceCharacter,
  createThiefCharacter,
} from '../three/characters';
import { createScrollingStreetSegments, setupCityLightingAndSky } from '../three/environment';
import {
  afterDraw,
  createStudioRenderer,
  detectSoftwareWebGL,
  setupStudioEnvironment,
} from '../three/rendererUtils';

export interface ChaseEngineState {
  thiefSpeedLevel: number; // 1..5
  policeSpeedLevel: number; // 1..5
  chaseGap: number; // 0.8 (caught) .. 10 (far ahead)
  targetLane: number; // -1, 0, 1
  paused: boolean;
  gameOver: boolean;
  boostFlashAt: number;
  policeBoostFlashAt: number;
}

interface GameChase3DProps {
  engineStateRef: React.MutableRefObject<ChaseEngineState>;
  onThiefCollectBox: () => void;
  onPoliceHitBox: () => void;
}

interface SpawnedBox {
  mesh: THREE.Group;
  lane: number; // -1, 0, 1
  z: number;
  thiefChecked: boolean;
  policeChecked: boolean;
  collected: boolean;
}

const LANE_X = [-2.65, 0, 2.65];

// Pre-allocated scratch helpers (zero GC in render loop)
const _camTargetPos = new THREE.Vector3();
const _camLookTarget = new THREE.Vector3();

export function GameChase3D({
  engineStateRef,
  onThiefCollectBox,
  onPoliceHitBox,
}: GameChase3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const callbacksRef = useRef({ onThiefCollectBox, onPoliceHitBox });
  callbacksRef.current = { onThiefCollectBox, onPoliceHitBox };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const renderer = createStudioRenderer(container, isSoftwareGl);
    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    const scene = new THREE.Scene();
    const envTex = setupStudioEnvironment(renderer, scene);
    setupCityLightingAndSky(scene, isSoftwareGl);

    const camera = new THREE.PerspectiveCamera(
      52,
      (container.clientWidth || window.innerWidth) / (container.clientHeight || window.innerHeight),
      0.1,
      160
    );
    // Elevated 3/4 chase camera behind police & thief so BOTH 3D characters + police car + road ahead are visible!
    camera.position.set(2.35, 4.75, 11.2);
    camera.lookAt(-0.35, 1.35, -7.5);

    const segmentLength = 24;
    const { segments } = createScrollingStreetSegments(maxAniso, segmentLength, 6);
    segments.forEach((s) => scene.add(s.group));

    // Foreground Thief running forward (-Z)
    const thief = createThiefCharacter(maxAniso);
    thief.root.position.set(0, 0, 0.2);
    thief.root.rotation.y = Math.PI; // Face forward along -Z
    scene.add(thief.root);

    // Pursuing Police Officer running fiercely behind thief
    const policeOfficer = createPoliceCharacter(maxAniso);
    policeOfficer.root.position.set(-1.35, 0, 4.8);
    policeOfficer.root.rotation.y = Math.PI;
    scene.add(policeOfficer.root);

    // Pursuing Police Patrol Car right behind/beside officer with flashing beacons
    const policeCar = createPoliceCar(maxAniso, isSoftwareGl);
    policeCar.root.position.set(1.35, 0, 6.2);
    policeCar.root.rotation.y = Math.PI;
    scene.add(policeCar.root);

    // Pooled Mystery "?" Boxes along the road
    const mysteryBoxes: SpawnedBox[] = [];
    for (let i = 0; i < 6; i++) {
      const boxMesh = createMysteryBox(maxAniso);
      const laneIdx = (i + 1) % 3;
      const zStart = -18 - i * 16;
      boxMesh.position.set(LANE_X[laneIdx], 0, zStart);
      scene.add(boxMesh);
      mysteryBoxes.push({
        mesh: boxMesh,
        lane: laneIdx - 1,
        z: zStart,
        thiefChecked: false,
        policeChecked: false,
        collected: false,
      });
    }

    // Subtle speed puff ring particles behind Thief when boosted
    const dustGroup = new THREE.Group();
    const dustGeo = new THREE.SphereGeometry(0.18, 8, 8);
    const dustMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.65 });
    const dustPuffs: { mesh: THREE.Mesh; life: number; vx: number; vy: number }[] = [];
    for (let i = 0; i < 10; i++) {
      const m = new THREE.Mesh(dustGeo, dustMat);
      m.visible = false;
      dustGroup.add(m);
      dustPuffs.push({ mesh: m, life: 0, vx: 0, vy: 0 });
    }
    scene.add(dustGroup);
    let dustIdx = 0;
    let dustTimer = 0;

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();
    let runPhase = 0;
    let policePhase = 0;
    let sirenClock = 0;
    let thiefLaneX = 0;
    let policeLaneX = -1.2;
    let carLaneX = 1.3;

    const handleResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.08);
      const st = engineStateRef.current;

      if (!st.paused && !st.gameOver) {
        const thiefWorldSpeed = 11 + st.thiefSpeedLevel * 2.8;
        const policeSpeedFactor = 0.8 + st.policeSpeedLevel * 0.22;

        // Scroll road segments backward (+Z) to create forward sprint motion along -Z
        for (const seg of segments) {
          seg.group.position.z += thiefWorldSpeed * delta;
          if (seg.group.position.z > segmentLength + 18) {
            seg.group.position.z -= segmentLength * segments.length;
          }
        }

        // Smooth thief lane switching & banking tilt
        const desiredX = LANE_X[st.targetLane + 1] ?? 0;
        const prevX = thiefLaneX;
        thiefLaneX = THREE.MathUtils.damp(thiefLaneX, desiredX, 11, delta);
        const lateralVel = (thiefLaneX - prevX) / Math.max(delta, 0.001);
        thief.root.position.x = thiefLaneX;
        thief.root.rotation.z = THREE.MathUtils.clamp(-lateralVel * 0.032, -0.25, 0.25);

        // Animate 3D Thief running
        runPhase += delta * (8.5 + st.thiefSpeedLevel * 1.45);
        animateCharacterRun(thief, runPhase, 0.85 + st.thiefSpeedLevel * 0.14, 0.24 + st.thiefSpeedLevel * 0.03);

        // Position 3D Police Officer + 3D Police Patrol Car dynamically based on chaseGap
        const gapZ = THREE.MathUtils.clamp(st.chaseGap, 0.7, 10.5);
        const officerTargetZ = thief.root.position.z + gapZ * 0.72 + 1.2;
        const carTargetZ = thief.root.position.z + gapZ * 0.92 + 2.4;

        policeOfficer.root.position.z = THREE.MathUtils.damp(policeOfficer.root.position.z, officerTargetZ, 5, delta);
        policeCar.root.position.z = THREE.MathUtils.damp(policeCar.root.position.z, carTargetZ, 4.5, delta);

        // Police Officer tracks thief lane subtly while leaving clear sightline
        const officerDesiredX = THREE.MathUtils.clamp(thiefLaneX * 0.6 - 0.95, -2.8, 1.8);
        const carDesiredX = THREE.MathUtils.clamp(thiefLaneX * 0.45 + 1.15, -1.6, 2.8);
        policeLaneX = THREE.MathUtils.damp(policeLaneX, officerDesiredX, 4.2, delta);
        carLaneX = THREE.MathUtils.damp(carLaneX, carDesiredX, 3.4, delta);

        policeOfficer.root.position.x = policeLaneX;
        policeCar.root.position.x = carLaneX;

        policePhase += delta * (8.2 + st.policeSpeedLevel * 1.35);
        animateCharacterRun(policeOfficer, policePhase, policeSpeedFactor, 0.24);

        // Spin police car wheels & bounce suspension
        for (const wheel of policeCar.wheels) {
          wheel.rotation.x -= thiefWorldSpeed * delta * 1.6;
        }
        policeCar.bodyGroup.position.y = Math.sin(sirenClock * 18) * 0.025;

        // Flashing red & blue police sirens
        sirenClock += delta;
        const redOn = Math.floor(sirenClock * 7) % 2 === 0;
        policeCar.redBeaconMat.emissiveIntensity = redOn ? 2.6 : 0.25;
        policeCar.blueBeaconMat.emissiveIntensity = redOn ? 0.25 : 2.6;
        if (policeCar.redBeaconLight && policeCar.blueBeaconLight) {
          policeCar.redBeaconLight.intensity = redOn ? 2.8 : 0.2;
          policeCar.blueBeaconLight.intensity = redOn ? 0.2 : 2.8;
        }

        // Update Mystery "?" Boxes
        for (const box of mysteryBoxes) {
          box.z += thiefWorldSpeed * delta;
          box.mesh.position.z = box.z;
          box.mesh.children[0].rotation.y += delta * 2.1;
          box.mesh.children[0].position.y = 0.88 + Math.sin(sirenClock * 4 + box.lane) * 0.16;

          // Thief collision check
          if (!box.thiefChecked && !box.collected && box.z >= -0.8 && box.z <= 1.2) {
            box.thiefChecked = true;
            if (Math.abs(thiefLaneX - LANE_X[box.lane + 1]) < 1.25) {
              box.collected = true;
              box.mesh.visible = false;
              callbacksRef.current.onThiefCollectBox();
            }
          }

          // Police collision check (if thief skipped the box and police runs into it!)
          if (
            !box.policeChecked &&
            !box.collected &&
            box.z >= policeOfficer.root.position.z - 0.8 &&
            box.z <= policeCar.root.position.z + 1.4
          ) {
            box.policeChecked = true;
            const boxX = LANE_X[box.lane + 1];
            const hitsOfficer = Math.abs(policeLaneX - boxX) < 1.35;
            const hitsCar = Math.abs(carLaneX - boxX) < 1.55;
            if (hitsOfficer || hitsCar) {
              box.collected = true;
              box.mesh.visible = false;
              callbacksRef.current.onPoliceHitBox();
            }
          }

          // Recycle box far ahead
          if (box.z > 18) {
            box.z -= 96;
            box.lane = Math.floor(Math.random() * 3) - 1;
            box.mesh.position.set(LANE_X[box.lane + 1], 0, box.z);
            box.thiefChecked = false;
            box.policeChecked = false;
            box.collected = false;
            box.mesh.visible = true;
          }
        }

        // Speed dust particles behind thief
        dustTimer += delta * (st.thiefSpeedLevel >= 3 ? 22 : 10);
        if (dustTimer >= 1) {
          dustTimer = 0;
          const puff = dustPuffs[dustIdx % dustPuffs.length];
          dustIdx++;
          puff.mesh.visible = true;
          puff.mesh.position.set(
            thief.root.position.x + (Math.random() - 0.5) * 0.45,
            0.18,
            thief.root.position.z + 0.45
          );
          puff.mesh.scale.setScalar(0.8);
          puff.life = 0.45;
          puff.vx = (Math.random() - 0.5) * 0.6;
          puff.vy = 0.7 + Math.random() * 0.5;
        }

        for (const p of dustPuffs) {
          if (p.life > 0) {
            p.life -= delta;
            p.mesh.position.z += thiefWorldSpeed * delta * 0.65;
            p.mesh.position.x += p.vx * delta;
            p.mesh.position.y += p.vy * delta;
            const s = Math.max(0.01, (p.life / 0.45) * 1.4);
            p.mesh.scale.setScalar(s);
            if (p.life <= 0) p.mesh.visible = false;
          }
        }

        // Dynamic camera framing & speed FOV widening
        const desiredFov = 50 + (st.thiefSpeedLevel - 1) * 2.2;
        camera.fov = THREE.MathUtils.damp(camera.fov, desiredFov, 4, delta);
        camera.updateProjectionMatrix();

        _camTargetPos.set(
          2.25 + thiefLaneX * 0.28,
          4.65 + (gapZ > 6 ? 0.3 : 0),
          policeCar.root.position.z + 4.8
        );
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _camTargetPos.x, 5, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _camTargetPos.y, 5, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _camTargetPos.z, 5, delta);

        _camLookTarget.set(thiefLaneX * 0.35 - 0.35, 1.35, -7.2);
        camera.lookAt(_camLookTarget);
      } else {
        // Still flash beacons subtly when paused
        sirenClock += delta;
        const redOn = Math.floor(sirenClock * 5) % 2 === 0;
        policeCar.redBeaconMat.emissiveIntensity = redOn ? 2.2 : 0.25;
        policeCar.blueBeaconMat.emissiveIntensity = redOn ? 0.25 : 2.2;
      }

      renderer.render(scene, camera);
      if (isSoftwareGl) {
        afterDraw(renderer, tick, (id) => {
          frameId = id;
        });
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry.dispose();
          if (Array.isArray(m.material)) {
            m.material.forEach((mat) => mat.dispose());
          } else {
            m.material.dispose();
          }
        }
      });
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [engineStateRef]);

  return <div ref={mountRef} className="absolute inset-0 w-full h-full" aria-label="Arena Kejaran 3D" />;
}
