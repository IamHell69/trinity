import { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface TrinityWorldCanvasProps {
  progressRef: React.MutableRefObject<number>;
}

function createSoftParticleTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(224, 250, 255, 1)');
    grad.addColorStop(0.35, 'rgba(34, 211, 238, 0.65)');
    grad.addColorStop(1, 'rgba(34, 211, 238, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function TrinityWorldCanvas({ progressRef }: TrinityWorldCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      canvas.style.display = 'none';
      return;
    }

    const isMobile = window.innerWidth < 768;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.35 : 1.75));
    renderer.setSize(window.innerWidth, window.innerHeight);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#040911');
    const fog = new THREE.FogExp2('#040911', 0.022);
    scene.fog = fog;

    const camera = new THREE.PerspectiveCamera(
      isMobile ? 54 : 44,
      window.innerWidth / window.innerHeight,
      0.1,
      260,
    );

    // Track disposable resources cleanly
    const disposables: { dispose: () => void }[] = [];
    const track = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item);
      return item;
    };

    // Scene Graph Hierarchy
    const worldRoot = new THREE.Group();
    const environment = new THREE.Group();
    const landmarks = new THREE.Group();
    const atmosphere = new THREE.Group();
    worldRoot.add(environment, landmarks, atmosphere);
    scene.add(worldRoot);

    // Lighting
    scene.add(new THREE.HemisphereLight(0x88e5f7, 0x0b1726, 0.85));
    const keyLight = new THREE.DirectionalLight(0xdff8ff, 2.2);
    keyLight.position.set(12, 18, 28);
    scene.add(keyLight);

    const brassFill = new THREE.DirectionalLight(0xf3b366, 1.05);
    brassFill.position.set(-14, 10, -45);
    scene.add(brassFill);

    const flyLight = new THREE.PointLight(0x22d3ee, 22, 48, 1.6);
    scene.add(flyLight);

    // Shared Materials
    const darkGlassMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0x0b1f30,
        roughness: 0.18,
        metalness: 0.25,
        clearcoat: 1,
        clearcoatRoughness: 0.1,
        transparent: true,
        opacity: 0.78,
      }),
    );

    const cyanWireMat = track(
      new THREE.MeshBasicMaterial({
        color: 0x22d3ee,
        wireframe: true,
        transparent: true,
        opacity: 0.36,
      }),
    );

    const cyanGlowMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x0ea5e9,
        emissive: 0x22d3ee,
        emissiveIntensity: 1.4,
        roughness: 0.25,
        metalness: 0.5,
      }),
    );

    const brassMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xd99b4e,
        emissive: 0x6b3d0c,
        emissiveIntensity: 0.35,
        roughness: 0.32,
        metalness: 0.85,
      }),
    );

    const basaltMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x162433,
        roughness: 0.75,
        metalness: 0.2,
      }),
    );

    // Environment: Recessed Corridor Grid & Telemetry Spine
    const grid = new THREE.GridHelper(320, 90, 0x114c5c, 0x091d2b);
    grid.position.set(0, -4.6, -55);
    environment.add(grid);

    const spineGeom = track(new THREE.BoxGeometry(0.14, 0.04, 190));
    const spine = new THREE.Mesh(spineGeom, cyanGlowMat);
    spine.position.set(0, -4.55, -52);
    environment.add(spine);

    // ---------------- Chapter 01 (z = 22): Triad Sanctuary Core ----------------
    const coreGroup = new THREE.Group();
    coreGroup.position.set(0, 0.4, 22);
    const coreIcoGeom = track(new THREE.IcosahedronGeometry(1.75, 1));
    const coreCrystal = new THREE.Mesh(coreIcoGeom, darkGlassMat);
    const coreWire = new THREE.Mesh(coreIcoGeom, cyanWireMat);
    coreWire.scale.setScalar(1.06);

    const ringGeom1 = track(new THREE.TorusGeometry(2.9, 0.035, 16, 96));
    const ring1 = new THREE.Mesh(ringGeom1, cyanGlowMat);
    const ringGeom2 = track(new THREE.TorusGeometry(3.55, 0.03, 16, 96));
    const ring2 = new THREE.Mesh(ringGeom2, brassMat);
    ring2.rotation.x = Math.PI * 0.38;

    const pulseRingGeom = track(new THREE.RingGeometry(4.2, 4.35, 64));
    const pulseRingMat = track(
      new THREE.MeshBasicMaterial({
        color: 0x22d3ee,
        transparent: true,
        opacity: 0.42,
        side: THREE.DoubleSide,
      }),
    );
    const pulseRing = new THREE.Mesh(pulseRingGeom, pulseRingMat);
    pulseRing.rotation.x = -Math.PI / 2;
    pulseRing.position.y = -3.8;

    coreGroup.add(coreCrystal, coreWire, ring1, ring2, pulseRing);
    landmarks.add(coreGroup);

    // ---------------- Chapter 02 (z = -8): Colloquium Amphitheater Arcs ----------------
    const amphitheaterGroup = new THREE.Group();
    amphitheaterGroup.position.set(2.8, -0.2, -8);
    for (let i = 0; i < 5; i++) {
      const radius = 3.2 + i * 1.15;
      const arcGeom = track(new THREE.TorusGeometry(radius, 0.055, 12, 72, Math.PI * 1.25));
      const arc = new THREE.Mesh(arcGeom, i % 2 === 0 ? cyanGlowMat : brassMat);
      arc.rotation.x = Math.PI * 0.42;
      arc.rotation.z = -Math.PI * 0.12 + i * 0.18;
      arc.position.y = -1.6 + i * 0.45;
      amphitheaterGroup.add(arc);
    }
    const lecternGeom = track(new THREE.CylinderGeometry(0.9, 1.35, 2.2, 8));
    const lectern = new THREE.Mesh(lecternGeom, darkGlassMat);
    lectern.position.y = -2.4;
    amphitheaterGroup.add(lectern);
    landmarks.add(amphitheaterGroup);

    // ---------------- Chapter 03 (z = -38): Sion Heritage Colonnade ----------------
    const colonnadeGroup = new THREE.Group();
    colonnadeGroup.position.set(-2.2, -0.4, -38);
    const pillarGeom = track(new THREE.CylinderGeometry(0.28, 0.34, 6.2, 12));
    const archGeom = track(new THREE.TorusGeometry(3.2, 0.14, 10, 48, Math.PI));
    const capitalGeom = track(new THREE.TorusGeometry(0.36, 0.05, 8, 24));

    for (let i = 0; i < 4; i++) {
      const zOffset = (i - 1.5) * 4.5;
      const leftPillar = new THREE.Mesh(pillarGeom, basaltMat);
      leftPillar.position.set(-3.2, -1.1, zOffset);
      const rightPillar = new THREE.Mesh(pillarGeom, basaltMat);
      rightPillar.position.set(3.2, -1.1, zOffset);

      const leftCap = new THREE.Mesh(capitalGeom, brassMat);
      leftCap.rotation.x = Math.PI / 2;
      leftCap.position.set(-3.2, 1.9, zOffset);
      const rightCap = new THREE.Mesh(capitalGeom, brassMat);
      rightCap.rotation.x = Math.PI / 2;
      rightCap.position.set(3.2, 1.9, zOffset);

      const arch = new THREE.Mesh(archGeom, i % 2 === 0 ? brassMat : cyanGlowMat);
      arch.position.set(0, 2.0, zOffset);

      colonnadeGroup.add(leftPillar, rightPillar, leftCap, rightCap, arch);
    }
    landmarks.add(colonnadeGroup);

    // ---------------- Chapter 04 (z = -68): Bio-Telemetry Double Helix ----------------
    const helixGroup = new THREE.Group();
    helixGroup.position.set(2.8, 0.3, -68);
    const nodeSphereGeom = track(new THREE.SphereGeometry(0.18, 16, 12));
    const rungGeom = track(new THREE.CylinderGeometry(0.035, 0.035, 3.2, 8));
    const helixCount = 24;
    for (let i = 0; i < helixCount; i++) {
      const y = (i - helixCount / 2) * 0.44;
      const angle = i * 0.45;
      const r = 1.65;
      const x = Math.cos(angle) * r;
      const z = Math.sin(angle) * r;

      const nodeA = new THREE.Mesh(nodeSphereGeom, cyanGlowMat);
      nodeA.position.set(x, y, z);
      const nodeB = new THREE.Mesh(nodeSphereGeom, brassMat);
      nodeB.position.set(-x, y, -z);

      const rung = new THREE.Mesh(rungGeom, darkGlassMat);
      rung.position.set(0, y, 0);
      rung.rotation.z = Math.PI / 2;
      rung.rotation.y = -angle;

      helixGroup.add(nodeA, nodeB, rung);
    }
    landmarks.add(helixGroup);

    // ---------------- Chapter 05 (z = -98): Four Pillars Gateway ----------------
    const gatewayGroup = new THREE.Group();
    gatewayGroup.position.set(-1.6, 0.2, -98);
    const monolithGeom = track(new THREE.BoxGeometry(1.15, 6.4, 0.35));
    const monolithFrameGeom = track(new THREE.BoxGeometry(1.22, 6.48, 0.4));
    const positions = [
      [-4.2, 0, 2.2],
      [-1.4, 0.3, -0.8],
      [1.4, 0.3, -0.8],
      [4.2, 0, 2.2],
    ];
    positions.forEach(([px, py, pz], idx) => {
      const glassPillar = new THREE.Mesh(monolithGeom, darkGlassMat);
      glassPillar.position.set(px, py - 0.6, pz);
      const wireFrame = new THREE.Mesh(monolithFrameGeom, cyanWireMat);
      wireFrame.position.copy(glassPillar.position);

      const capBar = new THREE.Mesh(
        track(new THREE.BoxGeometry(1.26, 0.08, 0.42)),
        idx % 2 === 0 ? cyanGlowMat : brassMat,
      );
      capBar.position.set(px, py + 2.68, pz);
      gatewayGroup.add(glassPillar, wireFrame, capBar);
    });
    landmarks.add(gatewayGroup);

    // ---------------- Chapter 06 (z = -128): Horizon Geodesic Beacon ----------------
    const beaconGroup = new THREE.Group();
    beaconGroup.position.set(0, 0.6, -128);
    const domeGeom = track(new THREE.IcosahedronGeometry(4.4, 2));
    const domeWire = new THREE.Mesh(domeGeom, cyanWireMat);
    const innerBeacon = new THREE.Mesh(track(new THREE.OctahedronGeometry(1.6, 0)), brassMat);
    const orbitRing = new THREE.Mesh(
      track(new THREE.TorusGeometry(5.6, 0.04, 12, 96)),
      cyanGlowMat,
    );
    orbitRing.rotation.x = Math.PI * 0.46;
    beaconGroup.add(domeWire, innerBeacon, orbitRing);
    landmarks.add(beaconGroup);

    // ---------------- Atmosphere: Floating Bioluminescent Motes ----------------
    const particleCount = isMobile ? 420 : 850;
    const pPositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      pPositions[i * 3] = (Math.random() - 0.5) * 34;
      pPositions[i * 3 + 1] = (Math.random() - 0.5) * 18;
      pPositions[i * 3 + 2] = 34 - Math.random() * 176;
    }
    const pGeom = track(new THREE.BufferGeometry());
    pGeom.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    const spriteTex = track(createSoftParticleTexture());
    const pMat = track(
      new THREE.PointsMaterial({
        size: 0.24,
        map: spriteTex,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    const particles = new THREE.Points(pGeom, pMat);
    atmosphere.add(particles);

    // ---------------- Cinematic Camera Spline ----------------
    const cameraPath = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.9, 31.5),
      new THREE.Vector3(-2.4, 1.3, 2.5),
      new THREE.Vector3(2.8, 1.4, -27.5),
      new THREE.Vector3(-2.6, 1.1, -57.5),
      new THREE.Vector3(2.6, 1.5, -87.5),
      new THREE.Vector3(0, 1.2, -116.5),
    ]);

    const targetPath = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.4, 21),
      new THREE.Vector3(2.4, 0.1, -9),
      new THREE.Vector3(-2.0, 0.1, -39),
      new THREE.Vector3(2.4, 0.3, -69),
      new THREE.Vector3(-1.4, 0.2, -99),
      new THREE.Vector3(0, 0.5, -129),
    ]);

    let pointerX = 0;
    let pointerY = 0;
    let smoothPtrX = 0;
    let smoothPtrY = 0;

    const onPointerMove = (e: PointerEvent) => {
      pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      pointerY = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      const mobileNow = window.innerWidth < 768;
      camera.fov = mobileNow ? 54 : 44;
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobileNow ? 1.35 : 1.75));
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', onResize);

    let smoothProgress = progressRef.current;
    let elapsed = 0;
    let prevTime = performance.now();
    let rafId = 0;
    const camPos = new THREE.Vector3();
    const lookTarget = new THREE.Vector3();

    const animate = (now: number) => {
      const dt = Math.min(0.05, (now - prevTime) / 1000);
      prevTime = now;

      const targetProg = Math.min(1, Math.max(0, progressRef.current));
      smoothProgress = reducedMotion
        ? targetProg
        : THREE.MathUtils.damp(smoothProgress, targetProg, 5.2, dt);

      if (!reducedMotion) {
        elapsed += dt;
        smoothPtrX = THREE.MathUtils.damp(smoothPtrX, pointerX, 4.5, dt);
        smoothPtrY = THREE.MathUtils.damp(smoothPtrY, pointerY, 4.5, dt);
      }

      // Position camera along flight spline + subtle restrained mouse parallax
      cameraPath.getPointAt(smoothProgress, camPos);
      targetPath.getPointAt(smoothProgress, lookTarget);

      camPos.x += smoothPtrX * 0.72;
      camPos.y -= smoothPtrY * 0.38;

      camera.position.copy(camPos);
      camera.lookAt(lookTarget);

      flyLight.position.set(camPos.x, camPos.y + 1.5, camPos.z - 6);

      // Subtle living motion on landmarks
      if (!reducedMotion) {
        coreCrystal.rotation.y = elapsed * 0.28;
        coreWire.rotation.y = elapsed * 0.28;
        ring1.rotation.z = elapsed * 0.35;
        ring2.rotation.y = -elapsed * 0.25;

        const pulsePhase = (elapsed * 0.45) % 1;
        pulseRing.scale.setScalar(0.8 + pulsePhase * 1.4);
        pulseRingMat.opacity = (1 - pulsePhase) * 0.42;

        amphitheaterGroup.rotation.y = Math.sin(elapsed * 0.25) * 0.08;
        helixGroup.rotation.y = elapsed * 0.32;
        domeWire.rotation.y = elapsed * 0.14;
        innerBeacon.rotation.y = -elapsed * 0.42;
        orbitRing.rotation.z = elapsed * 0.2;
      }

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      for (const item of disposables) {
        item.dispose();
      }
      renderer.dispose();
    };
  }, [progressRef]);

  return (
    <>
      <div className="world-webgl-fallback" aria-hidden="true" />
      <canvas ref={canvasRef} className="world-webgl-canvas" aria-hidden="true" />
    </>
  );
}
