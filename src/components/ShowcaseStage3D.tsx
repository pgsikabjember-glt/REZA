import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import {
  animateCharacterRun,
  createPoliceCharacter,
  createSoccerBall,
  createThiefCharacter,
} from '../three/characters';
import { createScrollingStreetSegments, setupCityLightingAndSky } from '../three/environment';
import {
  afterDraw,
  createStudioRenderer,
  detectSoftwareWebGL,
  setupStudioEnvironment,
} from '../three/rendererUtils';

export function ShowcaseStage3D() {
  const mountRef = useRef<HTMLDivElement | null>(null);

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
      46,
      (container.clientWidth || window.innerWidth) / (container.clientHeight || window.innerHeight),
      0.1,
      140
    );
    camera.position.set(0, 2.35, 8.6);
    camera.lookAt(0, 1.35, -2.5);

    const segmentLength = 24;
    const { segments } = createScrollingStreetSegments(maxAniso, segmentLength, 5);
    segments.forEach((s) => scene.add(s.group));

    // Left foreground: 3D Thief running diagonally toward camera-left
    const thief = createThiefCharacter(maxAniso);
    thief.root.position.set(-2.55, 0, 2.4);
    thief.root.rotation.y = 0.42;
    thief.root.scale.setScalar(1.22);
    scene.add(thief.root);

    // Right mid-ground: 3D Police Officer chasing energetically
    const police = createPoliceCharacter(maxAniso);
    police.root.position.set(2.55, 0, 1.2);
    police.root.rotation.y = -0.34;
    police.root.scale.setScalar(1.18);
    scene.add(police.root);

    // Floating spinning 3D Soccer Ball (top-right arc like Panel 1)
    const soccerBall = createSoccerBall(maxAniso, 0.72);
    soccerBall.position.set(2.8, 3.65, 0.5);
    scene.add(soccerBall);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();
    let elapsed = 0;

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
      elapsed += delta;

      // Scroll street backward so characters appear to sprint down the road
      const scrollSpeed = 9.5;
      for (const seg of segments) {
        seg.group.position.z += scrollSpeed * delta;
        if (seg.group.position.z > segmentLength + 14) {
          seg.group.position.z -= segmentLength * segments.length;
        }
      }

      animateCharacterRun(thief, elapsed * 10.5, 1.15, 0.28);
      animateCharacterRun(police, elapsed * 10.2 + 1.4, 1.1, 0.24);

      // Subtle dynamic hop for soccer ball
      soccerBall.rotation.y += delta * 2.4;
      soccerBall.rotation.x += delta * 1.6;
      soccerBall.position.y = 3.55 + Math.sin(elapsed * 2.8) * 0.22;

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
  }, []);

  return <div ref={mountRef} className="absolute inset-0 w-full h-full" aria-hidden="true" />;
}
