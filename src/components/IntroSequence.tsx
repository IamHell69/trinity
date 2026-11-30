import gsap from 'gsap';
import { Volume2, VolumeX } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { soundEngine } from '../utils/soundEngine';

interface IntroSequenceProps {
  onComplete: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
}

type IntroStage = 'ecg' | 'freeze' | 'split' | 'ready' | 'shattering';

function sampleEcgWaveform(tNorm: number): number {
  // Flatlines cleanly at start, then fires P-QRS-T complex & central high-voltage QRS shockwave
  if (tNorm < 0.14) return 0;
  const centers = [0.28, 0.5, 0.78];
  let y = 0;

  for (let i = 0; i < centers.length; i++) {
    const c = centers[i];
    const amp = i === 1 ? 1.65 : 0.7;
    const d = tNorm - c;
    y += amp * 0.14 * Math.exp(-Math.pow((d + 0.06) / 0.017, 2));
    y -= amp * 0.18 * Math.exp(-Math.pow((d + 0.018) / 0.007, 2));
    y += amp * 1.02 * Math.exp(-Math.pow(d / 0.008, 2));
    y -= amp * 0.3 * Math.exp(-Math.pow((d - 0.019) / 0.008, 2));
    y += amp * 0.24 * Math.exp(-Math.pow((d - 0.072) / 0.024, 2));
  }
  return y;
}

function createTrinityGlassTexture(width: number, height: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  const cw = Math.min(1920, Math.max(1024, Math.floor(width)));
  const ch = Math.min(1080, Math.max(640, Math.floor(height)));
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const bgGrad = ctx.createLinearGradient(0, 0, cw, ch);
    bgGrad.addColorStop(0, 'rgba(6, 14, 24, 0.94)');
    bgGrad.addColorStop(0.45, 'rgba(11, 30, 44, 0.88)');
    bgGrad.addColorStop(1, 'rgba(4, 10, 18, 0.95)');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, cw, ch);

    const radial = ctx.createRadialGradient(cw * 0.5, ch * 0.48, 20, cw * 0.5, ch * 0.48, cw * 0.42);
    radial.addColorStop(0, 'rgba(34, 211, 238, 0.2)');
    radial.addColorStop(0.55, 'rgba(14, 116, 144, 0.06)');
    radial.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = radial;
    ctx.fillRect(0, 0, cw, ch);

    const fontSize = Math.round(Math.min(cw * 0.145, 210));
    ctx.font = `600 ${fontSize}px "Newsreader", Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.shadowColor = 'rgba(34, 211, 238, 0.48)';
    ctx.shadowBlur = 28;
    ctx.fillStyle = '#F0FAFF';
    ctx.fillText('TRINITY', cw * 0.5, ch * 0.47);

    ctx.shadowBlur = 0;
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.55)';
    ctx.strokeText('TRINITY', cw * 0.5, ch * 0.47);

    const subSize = Math.round(Math.max(16, cw * 0.015));
    ctx.font = `500 ${subSize}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillStyle = 'rgba(165, 243, 252, 0.84)';
    ctx.fillText('2027  ·  13TH EDITION  ·  LTMMC & GH, SION', cw * 0.5, ch * 0.61);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export function IntroSequence({ onComplete, isMuted, onToggleMute }: IntroSequenceProps) {
  const [stage, setStage] = useState<IntroStage>(() =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 'ready'
      : 'ecg',
  );
  const rootRef = useRef<HTMLDivElement | null>(null);
  const ecgCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const leftDoorRef = useRef<HTMLDivElement | null>(null);
  const rightDoorRef = useRef<HTMLDivElement | null>(null);
  const wordLayerRef = useRef<HTMLDivElement | null>(null);
  const shatterCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const hasTriggeredShatter = useRef(false);

  // Stage 1 -> 2 -> 3: Biometric Iris + ECG Flatline->QRS Spike -> Freeze -> Horizontal Operating Theater Door Split
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const canvas = ecgCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let frozenAt = 0;
    let splitTriggered = false;
    let spikeSoundFired = false;
    const startTime = performance.now();
    const sweepDuration = 1520;
    const freezeHold = 520;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const drawFrame = (now: number) => {
      const elapsed = now - startTime;
      const w = window.innerWidth;
      const h = window.innerHeight;
      const midY = h * 0.5;
      const amplitudePx = Math.min(h * 0.16, 130);

      ctx.clearRect(0, 0, w, h);

      const progress = Math.min(1, elapsed / sweepDuration);

      if (progress >= 0.49 && !spikeSoundFired) {
        spikeSoundFired = true;
        soundEngine.playEcgSpike();
      }

      // Faint baseline
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.08)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, midY);
      ctx.lineTo(w, midY);
      ctx.stroke();

      // Shockwave ring on QRS spike
      if (progress >= 0.48) {
        const ringAge = Math.min(1, (progress - 0.48) / 0.52);
        const radius = ringAge * Math.max(w, h) * 0.52;
        const alpha = (1 - ringAge) * 0.48;
        ctx.beginPath();
        ctx.arc(w * 0.5, midY - amplitudePx * 0.65, radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(34, 211, 238, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 2.5 * (1 - ringAge * 0.6);
        ctx.stroke();
      }

      // ECG waveform trace
      const steps = 420;
      const maxStep = Math.floor(steps * progress);

      ctx.save();
      ctx.beginPath();
      for (let i = 0; i <= maxStep; i++) {
        const t = i / steps;
        const x = t * w;
        const y = midY - sampleEcgWaveform(t) * amplitudePx;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = '#06B6D4';
      ctx.shadowColor = '#22D3EE';
      ctx.shadowBlur = progress >= 1 ? 24 : 16;
      ctx.lineWidth = 3.2;
      ctx.stroke();

      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#ECFEFF';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.restore();

      if (progress < 1) {
        const headX = progress * w;
        const headY = midY - sampleEcgWaveform(progress) * amplitudePx;
        const headGlow = ctx.createRadialGradient(headX, headY, 0, headX, headY, 26);
        headGlow.addColorStop(0, 'rgba(236, 254, 255, 0.95)');
        headGlow.addColorStop(0.35, 'rgba(34, 211, 238, 0.55)');
        headGlow.addColorStop(1, 'rgba(34, 211, 238, 0)');
        ctx.fillStyle = headGlow;
        ctx.beginPath();
        ctx.arc(headX, headY, 26, 0, Math.PI * 2);
        ctx.fill();
      }

      if (progress >= 1 && frozenAt === 0) {
        frozenAt = now;
        setStage('freeze');
      }

      if (frozenAt > 0 && !splitTriggered && now - frozenAt >= freezeHold) {
        splitTriggered = true;
        setStage('split');

        const tl = gsap.timeline({
          onComplete: () => setStage('ready'),
        });

        // Split horizontally like automated operating theater doors
        if (leftDoorRef.current && rightDoorRef.current && wordLayerRef.current) {
          tl.to(
            leftDoorRef.current,
            {
              xPercent: -102,
              duration: 0.92,
              ease: 'power4.inOut',
            },
            0,
          )
            .to(
              rightDoorRef.current,
              {
                xPercent: 102,
                duration: 0.92,
                ease: 'power4.inOut',
              },
              0,
            )
            .fromTo(
              wordLayerRef.current,
              { opacity: 0, scale: 0.94, filter: 'blur(8px)' },
              {
                opacity: 1,
                scale: 1,
                filter: 'blur(0px)',
                duration: 0.82,
                ease: 'power3.out',
              },
              0.2,
            );
        }
      }

      if (!splitTriggered) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    rafId = requestAnimationFrame(drawFrame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  // Stage 4 -> 5: Tap anywhere -> WebGL 3D Glass Shatter + Sub-Bass Entry Hum -> Dashboard
  const triggerShatter = (clientX?: number, clientY?: number) => {
    soundEngine.unlock();
    if (hasTriggeredShatter.current) return;
    if (stage !== 'ready' && stage !== 'split') return;
    hasTriggeredShatter.current = true;
    setStage('shattering');
    soundEngine.playShowcaseEntry();

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion || !shatterCanvasRef.current) {
      onComplete();
      return;
    }

    const canvas = shatterCanvasRef.current;
    const width = window.innerWidth;
    const height = window.innerHeight;
    const tapX = ((clientX ?? width * 0.5) / width) * 2 - 1;
    const tapY = -(((clientY ?? height * 0.5) / height) * 2 - 1);

    if (wordLayerRef.current) {
      wordLayerRef.current.style.opacity = '0';
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      onComplete();
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    const camZ = 10;
    camera.position.set(0, 0, camZ);

    const visibleHeight = 2 * Math.tan((42 * Math.PI) / 360) * camZ;
    const visibleWidth = visibleHeight * camera.aspect;

    scene.add(new THREE.AmbientLight(0x8ee8f8, 1.15));
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
    keyLight.position.set(4, 6, 8);
    scene.add(keyLight);
    const rimLight = new THREE.PointLight(0x22d3ee, 28, 30);
    rimLight.position.set(tapX * (visibleWidth * 0.5), tapY * (visibleHeight * 0.5), 3);
    scene.add(rimLight);

    const glassTexture = createTrinityGlassTexture(width, height);

    const cols = 10;
    const rows = 7;
    const pts: { x: number; y: number; u: number; v: number }[][] = [];
    const impactX = tapX * (visibleWidth * 0.5);
    const impactY = tapY * (visibleHeight * 0.5);

    for (let r = 0; r <= rows; r++) {
      const rowPts: { x: number; y: number; u: number; v: number }[] = [];
      for (let c = 0; c <= cols; c++) {
        let u = c / cols;
        let v = r / rows;
        if (c > 0 && c < cols) {
          u += Math.sin(r * 12.9898 + c * 78.233) * 0.5 * (0.45 / cols);
        }
        if (r > 0 && r < rows) {
          v += Math.cos(r * 39.346 + c * 11.135) * 0.5 * (0.45 / rows);
        }
        rowPts.push({
          x: (u - 0.5) * visibleWidth,
          y: (v - 0.5) * visibleHeight,
          u,
          v,
        });
      }
      pts.push(rowPts);
    }

    interface Shard {
      mesh: THREE.Mesh;
      vel: THREE.Vector3;
      rotVel: THREE.Vector3;
      delay: number;
    }

    const shards: Shard[] = [];
    const sharedMat = new THREE.MeshPhysicalMaterial({
      map: glassTexture,
      roughness: 0.14,
      metalness: 0.08,
      reflectivity: 0.9,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
      transparent: true,
      opacity: 1,
      side: THREE.DoubleSide,
    });

    const addTriangleShard = (
      p0: { x: number; y: number; u: number; v: number },
      p1: { x: number; y: number; u: number; v: number },
      p2: { x: number; y: number; u: number; v: number },
    ) => {
      const cx = (p0.x + p1.x + p2.x) / 3;
      const cy = (p0.y + p1.y + p2.y) / 3;

      const shape = new THREE.Shape();
      shape.moveTo(p0.x - cx, p0.y - cy);
      shape.lineTo(p1.x - cx, p1.y - cy);
      shape.lineTo(p2.x - cx, p2.y - cy);
      shape.closePath();

      const geom = new THREE.ExtrudeGeometry(shape, {
        depth: 0.06,
        bevelEnabled: true,
        bevelThickness: 0.012,
        bevelSize: 0.01,
        bevelSegments: 1,
      });

      const posAttr = geom.attributes.position;
      const uvAttr = geom.attributes.uv;
      for (let i = 0; i < posAttr.count; i++) {
        const wx = posAttr.getX(i) + cx;
        const wy = posAttr.getY(i) + cy;
        uvAttr.setXY(i, wx / visibleWidth + 0.5, wy / visibleHeight + 0.5);
      }
      uvAttr.needsUpdate = true;

      const mesh = new THREE.Mesh(geom, sharedMat);
      mesh.position.set(cx, cy, 0);
      scene.add(mesh);

      const dx = cx - impactX;
      const dy = cy - impactY;
      const dist = Math.hypot(dx, dy) + 0.001;
      const impulse = Math.max(2.6, 8.8 - dist * 0.55);

      shards.push({
        mesh,
        vel: new THREE.Vector3(
          (dx / dist) * impulse + (Math.random() - 0.5) * 2.2,
          (dy / dist) * impulse + Math.random() * 1.6,
          2.2 + Math.random() * 5.4,
        ),
        rotVel: new THREE.Vector3(
          (Math.random() - 0.5) * 6.5,
          (Math.random() - 0.5) * 6.5,
          (Math.random() - 0.5) * 4.5,
        ),
        delay: Math.min(0.14, dist * 0.012),
      });
    };

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const tl = pts[r][c];
        const tr = pts[r][c + 1];
        const bl = pts[r + 1][c];
        const br = pts[r + 1][c + 1];
        if ((r + c) % 2 === 0) {
          addTriangleShard(tl, tr, br);
          addTriangleShard(tl, br, bl);
        } else {
          addTriangleShard(tl, tr, bl);
          addTriangleShard(tr, br, bl);
        }
      }
    }

    const shatterStart = performance.now();
    const totalDuration = 1050;
    let prev = shatterStart;
    let rafId = 0;

    if (rootRef.current) {
      gsap.to(rootRef.current, {
        backgroundColor: 'rgba(2, 5, 9, 0)',
        duration: 0.72,
        ease: 'power2.out',
      });
    }

    const animateShatter = (now: number) => {
      const elapsed = now - shatterStart;
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      const elapsedSec = elapsed / 1000;

      for (let i = 0; i < shards.length; i++) {
        const s = shards[i];
        if (elapsedSec >= s.delay) {
          s.vel.y -= 9.5 * dt;
          s.mesh.position.addScaledVector(s.vel, dt);
          s.mesh.rotation.x += s.rotVel.x * dt;
          s.mesh.rotation.y += s.rotVel.y * dt;
          s.mesh.rotation.z += s.rotVel.z * dt;
        }
      }

      const fadeProgress = Math.max(0, (elapsed - 420) / (totalDuration - 420));
      sharedMat.opacity = Math.max(0, 1 - fadeProgress);

      renderer.render(scene, camera);

      if (elapsed < totalDuration) {
        rafId = requestAnimationFrame(animateShatter);
      } else {
        cleanup();
        onComplete();
      }
    };

    const cleanup = () => {
      cancelAnimationFrame(rafId);
      for (const s of shards) {
        s.mesh.geometry.dispose();
      }
      sharedMat.dispose();
      glassTexture.dispose();
      renderer.dispose();
    };

    rafId = requestAnimationFrame(animateShatter);
  };

  return (
    <div
      ref={rootRef}
      className={`intro-overlay ${stage === 'shattering' ? 'is-shattering' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="TRINITY 2027 Surgical Theater Diagnostic Scan"
      onClick={(e) => {
        if ((e.target as HTMLElement).closest('.intro-controls-top')) return;
        triggerShatter(e.clientX, e.clientY);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          triggerShatter();
        } else if (e.key === 'Escape') {
          onComplete();
        }
      }}
      tabIndex={0}
    >
      {/* Horizontal Automated Operating Theater Doors */}
      <div className="intro-shutters" aria-hidden="true">
        <div ref={leftDoorRef} className="intro-door intro-door-left" />
        <div ref={rightDoorRef} className="intro-door intro-door-right" />
      </div>

      {/* Biometric Iris Lock-On Reticle */}
      {(stage === 'ecg' || stage === 'freeze') && (
        <motion.div
          className="biometric-iris-wrap"
          aria-hidden="true"
          initial={{ scale: 1.18, opacity: 0.45 }}
          animate={
            stage === 'freeze'
              ? { scale: 1, opacity: 0.95, rotate: 45 }
              : { scale: 1, opacity: 0.78, rotate: 180 }
          }
          transition={{ duration: 1.4, ease: [0.23, 1, 0.32, 1] }}
        >
          <svg viewBox="0 0 240 240" className="biometric-iris-svg">
            <circle
              cx="120"
              cy="120"
              r="104"
              fill="none"
              stroke="rgba(34,211,238,0.28)"
              strokeWidth="1"
              strokeDasharray="12 8"
            />
            <circle
              cx="120"
              cy="120"
              r="76"
              fill="none"
              stroke="rgba(34,211,238,0.5)"
              strokeWidth="1.2"
              strokeDasharray="32 14"
            />
            <circle cx="120" cy="120" r="36" fill="none" stroke="rgba(244,63,94,0.45)" strokeWidth="1" />
          </svg>
        </motion.div>
      )}

      {/* Live ECG Waveform & Shockwave */}
      {(stage === 'ecg' || stage === 'freeze') && (
        <canvas ref={ecgCanvasRef} className="intro-ecg-canvas" aria-hidden="true" />
      )}

      {(stage === 'ecg' || stage === 'freeze') && (
        <div className="intro-telemetry-badge tabular-nums" aria-hidden="true">
          {stage === 'ecg'
            ? 'BIOMETRIC IRIS · DIAGNOSTIC SCAN'
            : 'QRS LOCKED · OPERATING THEATER READY'}
        </div>
      )}

      {/* Revealed TRINITY Wordmark after doors split */}
      <div
        ref={wordLayerRef}
        className={`intro-word-stage ${stage === 'ready' || stage === 'split' ? 'is-visible' : ''}`}
      >
        <div className="intro-glass-pane">
          <h1 className="intro-trinity-word">TRINITY</h1>
          <p className="intro-trinity-sub tabular-nums">
            2027 · 13TH EDITION · LTMMC &amp; GH, SION
          </p>
        </div>

        <p className={`intro-tap-cue ${stage === 'ready' ? 'is-visible' : ''}`}>
          Tap anywhere on screen to shatter &amp; enter
        </p>
      </div>

      {/* Real-time 3D WebGL Glass Shatter Canvas */}
      <canvas
        ref={shatterCanvasRef}
        className={`intro-shatter-canvas ${stage === 'shattering' ? 'is-active' : ''}`}
        aria-hidden="true"
      />

      <div className="intro-controls-top">
        <button
          type="button"
          className="intro-audio-btn"
          aria-label={isMuted ? 'Unmute UI sound' : 'Mute UI sound'}
          onClick={(e) => {
            e.stopPropagation();
            onToggleMute();
          }}
        >
          {isMuted ? <VolumeX size={16} strokeWidth={2} /> : <Volume2 size={16} strokeWidth={2} />}
          <span>{isMuted ? 'Sound Off' : 'Sound On'}</span>
        </button>

        <button
          type="button"
          className="intro-skip-btn"
          onClick={(e) => {
            e.stopPropagation();
            soundEngine.unlock();
            soundEngine.playShowcaseEntry();
            onComplete();
          }}
        >
          Skip intro
        </button>
      </div>
    </div>
  );
}
