import React, { useRef, useState } from 'react';

/**
 * Lightweight, accessible 3D micro-tilt container inspired by Antigravity UI.
 * Uses subtle CSS perspective + pointer-tracked specular highlight while keeping
 * touch devices and reduced-motion preferences completely flat and distraction-free.
 */
export function Tilt3D({
  children,
  className = '',
  maxTilt = 4,
  scale = 1.01,
  perspective = 1100,
  glare = true,
  glareColor = 'rgba(255, 255, 255, 0.45)',
  glareSize = 260,
}) {
  const cardRef = useRef(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  const canTilt = () => {
    if (typeof window === 'undefined') return false;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    const finePointer = window.matchMedia?.('(hover: hover) and (pointer: fine)')?.matches;
    return !reduced && finePointer;
  };

  const handleMouseMove = (e) => {
    if (!canTilt() || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    const ry = (px - 0.5) * (maxTilt * 2);
    const rx = (0.5 - py) * (maxTilt * 2);

    setTilt({
      rx: Number(rx.toFixed(2)),
      ry: Number(ry.toFixed(2)),
      gx: Number((px * 100).toFixed(1)),
      gy: Number((py * 100).toFixed(1)),
      active: true,
    });
  };

  const handleMouseLeave = () => {
    setTilt((prev) => ({ ...prev, rx: 0, ry: 0, active: false }));
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`relative ${className}`}
      style={{
        transformStyle: 'preserve-3d',
        transform: tilt.active
          ? `perspective(${perspective}px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale3d(${scale}, ${scale}, 1)`
          : `perspective(${perspective}px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`,
        transition: tilt.active
          ? 'transform 140ms cubic-bezier(0.22, 1, 0.36, 1)'
          : 'transform 520ms cubic-bezier(0.22, 1, 0.36, 1)',
        willChange: 'transform',
      }}
    >
      {children}

      {glare && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300"
          style={{
            opacity: tilt.active ? 1 : 0,
            background: `radial-gradient(${glareSize}px circle at ${tilt.gx}% ${tilt.gy}%, ${glareColor}, transparent 70%)`,
            transform: 'translateZ(1px)',
          }}
        />
      )}
    </div>
  );
}
