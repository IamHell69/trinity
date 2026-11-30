import { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface AnatomicalMriCanvasProps {
  sliceProgressRef: React.MutableRefObject<number>; // 0 (top cranium) -> 1 (lower thorax)
  velocityRef: React.MutableRefObject<number>;
}

const XRAY_SHELL_VERT = /* glsl */ `
  varying vec3 vWorldPos;
  varying vec3 vViewNormal;
  varying vec3 vViewDir;

  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPosition.xyz;
    vec4 mvPos = viewMatrix * worldPosition;
    vViewNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const XRAY_SHELL_FRAG = /* glsl */ `
  uniform float uSliceY;
  uniform float uVelocity;
  uniform float uTime;
  uniform vec3 uBaseColor;
  uniform vec3 uLaserColor;

  varying vec3 vWorldPos;
  varying vec3 vViewNormal;
  varying vec3 vViewDir;

  void main() {
    float ndotv = abs(dot(normalize(vViewNormal), normalize(vViewDir)));
    float fresnel = pow(1.0 - clamp(ndotv, 0.0, 1.0), 2.35);

    float distToSlice = abs(vWorldPos.y - uSliceY);
    float bandWidth = 0.22 + min(0.55, abs(uVelocity) * 0.45);
    float sliceHit = exp(-pow(distToSlice / bandWidth, 2.0));
    float scanLine = 0.85 + 0.15 * sin(vWorldPos.y * 42.0 - uTime * 3.0);

    vec3 col = uBaseColor * (0.35 + fresnel * 1.45) * scanLine;
    col += uLaserColor * sliceHit * 2.2;

    float alpha = clamp(fresnel * 0.62 + 0.06 + sliceHit * 0.52, 0.0, 0.96);
    gl_FragColor = vec4(col, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const NETWORK_VERT = /* glsl */ `
  varying vec3 vWorldPos;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const NETWORK_FRAG = /* glsl */ `
  uniform float uSliceY;
  uniform float uVelocity;
  uniform float uTime;
  uniform vec3 uNetworkColor;
  uniform float uPhaseOffset;

  varying vec3 vWorldPos;
  varying vec2 vUv;

  void main() {
    float dist = abs(vWorldPos.y - uSliceY);
    float band = 0.34 + min(0.65, abs(uVelocity) * 0.5);
    float activeSlice = exp(-pow(dist / band, 2.0));

    // Flowing pulse along vascular/neural pathways
    float pulse = 0.6 + 0.4 * sin(vUv.x * 22.0 - uTime * 4.2 + uPhaseOffset);
    vec3 col = uNetworkColor * (0.28 + activeSlice * 2.6 * pulse);
    float alpha = clamp(0.18 + activeSlice * 0.82, 0.0, 1.0);

    gl_FragColor = vec4(col, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const LASER_PLANE_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const LASER_PLANE_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uVelocity;
  varying vec2 vUv;

  void main() {
    vec2 centered = vUv * 2.0 - 1.0;
    float r = length(centered);
    if (r > 1.0) discard;

    float outerRing = exp(-pow((r - 0.94) / 0.032, 2.0));
    float midRing = exp(-pow((r - 0.58) / 0.018, 2.0));
    float sweep = 0.5 + 0.5 * sin(r * 26.0 - uTime * 3.5);
    float grid = smoothstep(0.95, 1.0, abs(sin(centered.x * 20.0))) +
                 smoothstep(0.95, 1.0, abs(sin(centered.y * 20.0)));

    float energy = 1.0 + min(1.2, abs(uVelocity) * 1.4);
    vec3 cyan = vec3(0.13, 0.83, 0.93);
    vec3 crimson = vec3(0.96, 0.25, 0.37);
    vec3 col = mix(cyan, crimson, outerRing * 0.35) * (outerRing * 1.6 + midRing * 0.9 + grid * 0.25 + sweep * 0.12) * energy;
    float alpha = clamp((1.0 - r) * 0.28 + outerRing * 0.85 + midRing * 0.55 + grid * 0.16, 0.0, 0.95);

    gl_FragColor = vec4(col, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export function AnatomicalMriCanvas({
  sliceProgressRef,
  velocityRef,
}: AnatomicalMriCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const parent = canvas.parentElement;
    const w = parent ? parent.clientWidth : 640;
    const h = parent ? parent.clientHeight : 600;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(w, h);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, w / Math.max(1, h), 0.1, 40);
    camera.position.set(0, 0.3, 8.2);
    camera.lookAt(0, 0.1, 0);

    const disposables: { dispose: () => void }[] = [];
    const track = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item);
      return item;
    };

    const bodyGroup = new THREE.Group();
    scene.add(bodyGroup);

    const sliceYUniform = { value: 2.2 };
    const velocityUniform = { value: 0 };
    const timeUniform = { value: 0 };

    const shellMat = track(
      new THREE.ShaderMaterial({
        uniforms: {
          uSliceY: sliceYUniform,
          uVelocity: velocityUniform,
          uTime: timeUniform,
          uBaseColor: { value: new THREE.Color('#22d3ee') },
          uLaserColor: { value: new THREE.Color('#ecfeff') },
        },
        vertexShader: XRAY_SHELL_VERT,
        fragmentShader: XRAY_SHELL_FRAG,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );

    const neuralMat = track(
      new THREE.ShaderMaterial({
        uniforms: {
          uSliceY: sliceYUniform,
          uVelocity: velocityUniform,
          uTime: timeUniform,
          uNetworkColor: { value: new THREE.Color('#22d3ee') },
          uPhaseOffset: { value: 0.0 },
        },
        vertexShader: NETWORK_VERT,
        fragmentShader: NETWORK_FRAG,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );

    const vascularMat = track(
      new THREE.ShaderMaterial({
        uniforms: {
          uSliceY: sliceYUniform,
          uVelocity: velocityUniform,
          uTime: timeUniform,
          uNetworkColor: { value: new THREE.Color('#f43f5e') },
          uPhaseOffset: { value: 1.8 },
        },
        vertexShader: NETWORK_VERT,
        fragmentShader: NETWORK_FRAG,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );

    // 1. Cranium Vault & Facial Jaw Silhouette
    const cranium = new THREE.Mesh(track(new THREE.SphereGeometry(0.78, 36, 28)), shellMat);
    cranium.scale.set(0.88, 1.08, 1.0);
    cranium.position.set(0, 2.05, 0);

    const jaw = new THREE.Mesh(track(new THREE.CylinderGeometry(0.46, 0.28, 0.65, 24, 1, true)), shellMat);
    jaw.position.set(0, 1.48, 0.14);

    // 2. Cervical & Thoracic Spine Column
    for (let i = 0; i < 14; i++) {
      const y = 1.25 - i * 0.21;
      const vertebra = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.17, 0.18, 0.12, 16)),
        shellMat,
      );
      vertebra.position.set(0, y, -0.18 - Math.sin(i * 0.25) * 0.08);
      bodyGroup.add(vertebra);
    }

    // 3. Thoracic Rib Cage & Sternum Shell
    const ribPairs = 7;
    for (let i = 0; i < ribPairs; i++) {
      const y = 0.55 - i * 0.25;
      const rx = 0.92 + Math.sin((i / ribPairs) * Math.PI) * 0.32;
      const ribGeom = track(new THREE.TorusGeometry(rx, 0.038, 10, 40, Math.PI * 1.42));
      const rib = new THREE.Mesh(ribGeom, shellMat);
      rib.rotation.x = Math.PI / 2 + 0.16;
      rib.rotation.z = -Math.PI * 0.21;
      rib.scale.set(1, 0.78, 1);
      rib.position.set(0, y, 0.02);
      bodyGroup.add(rib);
    }

    const torsoEnvelope = new THREE.Mesh(
      track(new THREE.CylinderGeometry(1.18, 0.88, 2.35, 36, 12, true)),
      shellMat,
    );
    torsoEnvelope.scale.set(1.05, 1, 0.72);
    torsoEnvelope.position.set(0, -0.25, 0);

    bodyGroup.add(cranium, jaw, torsoEnvelope);

    // 4. Internal Neural Network (Cyan Shader Tubes)
    const addTube = (points: THREE.Vector3[], radius: number, mat: THREE.Material) => {
      const curve = new THREE.CatmullRomCurve3(points);
      const geom = track(new THREE.TubeGeometry(curve, 36, radius, 8, false));
      bodyGroup.add(new THREE.Mesh(geom, mat));
    };

    // Central spinal cord + cranial neural arborization
    addTube(
      [
        new THREE.Vector3(0, -1.45, -0.16),
        new THREE.Vector3(0, 0.0, -0.18),
        new THREE.Vector3(0, 1.2, -0.14),
        new THREE.Vector3(0, 2.05, -0.04),
        new THREE.Vector3(0.28, 2.38, 0.16),
      ],
      0.045,
      neuralMat,
    );
    addTube(
      [
        new THREE.Vector3(0, 1.9, -0.02),
        new THREE.Vector3(-0.34, 2.28, 0.18),
        new THREE.Vector3(-0.18, 2.48, -0.18),
      ],
      0.032,
      neuralMat,
    );
    // Left & right brachial plexus branches
    [-1, 1].forEach((side) => {
      addTube(
        [
          new THREE.Vector3(0, 0.72, -0.14),
          new THREE.Vector3(side * 0.55, 0.56, -0.05),
          new THREE.Vector3(side * 1.05, 0.18, 0.02),
          new THREE.Vector3(side * 1.22, -0.45, 0.08),
        ],
        0.026,
        neuralMat,
      );
    });

    // 5. Internal Vascular Arterial Network (Crimson Shader Tubes)
    // Aortic arch + descending aorta
    addTube(
      [
        new THREE.Vector3(0.12, -1.5, 0.04),
        new THREE.Vector3(0.08, -0.35, 0.08),
        new THREE.Vector3(-0.08, 0.35, 0.16),
        new THREE.Vector3(-0.02, 0.62, 0.06),
        new THREE.Vector3(0.16, 0.25, 0.18),
      ],
      0.052,
      vascularMat,
    );
    // Bilateral carotid arteries ascending into cranium
    [-1, 1].forEach((side) => {
      addTube(
        [
          new THREE.Vector3(side * 0.08, 0.45, 0.1),
          new THREE.Vector3(side * 0.16, 1.25, 0.08),
          new THREE.Vector3(side * 0.22, 1.98, 0.12),
          new THREE.Vector3(side * 0.32, 2.22, -0.05),
        ],
        0.028,
        vascularMat,
      );
      // Subclavian / thoracic vascular loops
      addTube(
        [
          new THREE.Vector3(0, 0.38, 0.12),
          new THREE.Vector3(side * 0.48, 0.28, 0.18),
          new THREE.Vector3(side * 0.88, -0.18, 0.12),
          new THREE.Vector3(side * 0.64, -0.78, 0.04),
        ],
        0.024,
        vascularMat,
      );
    });

    // 6. Glowing Horizontal MRI Laser Scan Plane
    const laserMat = track(
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: timeUniform,
          uVelocity: velocityUniform,
        },
        vertexShader: LASER_PLANE_VERT,
        fragmentShader: LASER_PLANE_FRAG,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      }),
    );
    const laserPlane = new THREE.Mesh(track(new THREE.PlaneGeometry(3.8, 3.8)), laserMat);
    laserPlane.rotation.x = -Math.PI / 2;
    scene.add(laserPlane);

    const resizeObserver = new ResizeObserver(() => {
      if (!parent) return;
      const nw = parent.clientWidth;
      const nh = parent.clientHeight;
      if (nw === 0 || nh === 0) return;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    });
    if (parent) resizeObserver.observe(parent);

    let smoothSlice = 0.2;
    let prev = performance.now();
    let rafId = 0;

    const animate = (now: number) => {
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;

      const targetSlice = Math.min(1, Math.max(0, sliceProgressRef.current));
      smoothSlice = reducedMotion
        ? targetSlice
        : THREE.MathUtils.damp(smoothSlice, targetSlice, 7.5, dt);

      // Map [0..1] slice progress from top cranium (y = +2.55) to lower thorax (y = -1.45)
      const sliceY = THREE.MathUtils.lerp(2.55, -1.45, smoothSlice);
      sliceYUniform.value = sliceY;
      velocityUniform.value = THREE.MathUtils.damp(
        velocityUniform.value,
        velocityRef.current,
        8,
        dt,
      );
      if (!reducedMotion) {
        timeUniform.value += dt;
        bodyGroup.rotation.y = Math.sin(timeUniform.value * 0.35) * 0.32;
      }
      laserPlane.position.y = sliceY;

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      for (const item of disposables) {
        item.dispose();
      }
      renderer.dispose();
    };
  }, [sliceProgressRef, velocityRef]);

  return <canvas ref={canvasRef} className="mri-webgl-canvas" aria-hidden="true" />;
}

