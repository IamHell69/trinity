import { motion, useMotionTemplate, useMotionValue, useSpring } from 'motion/react';
import { useState } from 'react';
import { soundEngine } from '../utils/soundEngine';

interface XRayLensPhotoProps {
  src: string;
  alt: string;
  telemetryTag: string;
  blueprintLabel: string;
}

export function XRayLensPhoto({
  src,
  alt,
  telemetryTag,
  blueprintLabel,
}: XRayLensPhotoProps) {
  const [hovered, setHovered] = useState(false);
  const [coords, setCoords] = useState({ x: 50, y: 50 });

  const rawX = useMotionValue(-200);
  const rawY = useMotionValue(-200);
  const lensX = useSpring(rawX, { stiffness: 320, damping: 28, mass: 0.4 });
  const lensY = useSpring(rawY, { stiffness: 320, damping: 28, mass: 0.4 });

  const clipMask = useMotionTemplate`circle(94px at ${lensX}px ${lensY}px)`;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    rawX.set(x);
    rawY.set(y);
    setCoords({
      x: Math.round((x / Math.max(1, rect.width)) * 100),
      y: Math.round((y / Math.max(1, rect.height)) * 100),
    });
  };

  return (
    <div
      className="xray-photo-frame"
      onPointerEnter={(e) => {
        setHovered(true);
        handlePointerMove(e);
        soundEngine.playHoverPing();
      }}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setHovered(false)}
    >
      {/* Base Real Photograph */}
      <img src={src} alt={alt} className="xray-base-img" />

      {/* Live X-Ray / Blueprint Layer Revealed Inside the Flashlight Lens */}
      <motion.div
        className="xray-reveal-layer"
        aria-hidden="true"
        style={{ clipPath: hovered ? clipMask : 'circle(0px at 50% 50%)' }}
      >
        <img src={src} alt="" className="xray-inverted-img" />
        <svg className="xray-blueprint-svg" viewBox="0 0 400 225" preserveAspectRatio="none">
          <defs>
            <pattern id="xray-grid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path
                d="M 20 0 L 0 0 0 20"
                fill="none"
                stroke="rgba(34, 211, 238, 0.34)"
                strokeWidth="0.6"
              />
            </pattern>
          </defs>
          <rect width="400" height="225" fill="url(#xray-grid)" />
          <line x1="0" y1="112.5" x2="400" y2="112.5" stroke="rgba(244, 63, 94, 0.45)" strokeWidth="0.7" />
          <line x1="200" y1="0" x2="200" y2="225" stroke="rgba(34, 211, 238, 0.45)" strokeWidth="0.7" />
          <circle cx="200" cy="112.5" r="56" fill="none" stroke="rgba(34, 211, 238, 0.55)" strokeDasharray="4 4" strokeWidth="0.9" />
        </svg>
        <span className="xray-blueprint-tag tabular-nums">{blueprintLabel}</span>
      </motion.div>

      {/* Following Reticle Ring */}
      {hovered && (
        <motion.div
          className="xray-lens-reticle"
          aria-hidden="true"
          style={{ x: lensX, y: lensY }}
        >
          <span className="xray-lens-crosshair" />
          <span className="xray-lens-readout tabular-nums">
            {telemetryTag} · {coords.x}:{coords.y}
          </span>
        </motion.div>
      )}
    </div>
  );
}

