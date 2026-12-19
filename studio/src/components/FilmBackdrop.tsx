import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS } from '../theme/tokens';

const PARTICLES = Array.from({ length: 18 }, (_, i) => ({
  x: ((i * 37) % 94) + 3,
  y: ((i * 53) % 90) + 5,
  size: (i % 3) * 2.2 + 2.2,
  speed: 0.08 + (i % 5) * 0.035,
  gold: i % 3 !== 0,
  phase: i * 1.3,
}));

export const FilmBackdrop: React.FC<{ isShort?: boolean }> = ({ isShort = false }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const glowX = interpolate(frame % 300, [0, 150, 300], [42, 58, 42]);
  const glowY = isShort
    ? interpolate(frame % 360, [0, 180, 360], [30, 44, 30])
    : interpolate(frame % 360, [0, 180, 360], [36, 48, 36]);
  const gridOffset = (frame * 0.3) % 80;
  const beamShift = interpolate(frame % 420, [0, 210, 420], [-12, 12, -12]);
  const progress = Math.min(1, frame / Math.max(1, durationInFrames - 1));

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.bgDeep, overflow: 'hidden' }}>
      {/* Warm gold key glow */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${glowX}% ${glowY}%, rgba(245,158,11,0.16) 0%, rgba(11,15,25,0.92) 48%, ${COLORS.bgDeep} 100%)`,
        }}
      />

      {/* Cool rim light */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${isShort ? 82 : 88}% 86%, rgba(56,189,248,0.12) 0%, transparent 46%)`,
        }}
      />

      {/* Volumetric diagonal cinema light beam */}
      <div
        style={{
          position: 'absolute',
          top: '-30%',
          left: `${18 + beamShift}%`,
          width: isShort ? '48%' : '32%',
          height: '160%',
          background:
            'linear-gradient(90deg, transparent 0%, rgba(245,158,11,0.045) 50%, transparent 100%)',
          transform: 'rotate(-18deg)',
          pointerEvents: 'none',
        }}
      />

      {/* Perspective-inspired blueprint grid */}
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(rgba(248,250,252,0.042) 1px, transparent 1px), linear-gradient(90deg, rgba(248,250,252,0.042) 1px, transparent 1px)`,
          backgroundSize: '80px 80px',
          backgroundPosition: `${gridOffset}px ${gridOffset * 0.6}px`,
        }}
      />

      {/* Floating deterministic ambient dust / bokeh particles */}
      <AbsoluteFill style={{ pointerEvents: 'none' }}>
        {PARTICLES.map((p, idx) => {
          const yPos = (p.y - frame * p.speed + 200) % 100;
          const xDrift = p.x + Math.sin(frame * 0.02 + p.phase) * 1.4;
          const opacity = 0.14 + 0.16 * Math.sin(frame * 0.04 + p.phase);
          return (
            <div
              key={idx}
              style={{
                position: 'absolute',
                left: `${xDrift}%`,
                top: `${yPos}%`,
                width: p.size,
                height: p.size,
                borderRadius: '50%',
                backgroundColor: p.gold ? COLORS.gold : COLORS.blue,
                opacity,
                boxShadow: `0 0 ${p.size * 3.5}px ${p.gold ? COLORS.gold : COLORS.blue}`,
              }}
            />
          );
        })}
      </AbsoluteFill>

      {/* Deep cinema vignette */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse at center, transparent 42%, rgba(2, 4, 10, 0.80) 100%)',
        }}
      />

      {/* Subtle editorial film grain */}
      <AbsoluteFill style={{ opacity: 0.055, mixBlendMode: 'overlay' }}>
        <svg width="100%" height="100%">
          <filter id="ledger-grain-v2">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.80"
              numOctaves="2"
              seed={Math.floor(frame / 2)}
            />
          </filter>
          <rect width="100%" height="100%" filter="url(#ledger-grain-v2)" />
        </svg>
      </AbsoluteFill>

      {/* Global cinema progress bar at very top */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: isShort ? 7 : 5,
          backgroundColor: 'rgba(248,250,252,0.08)',
          zIndex: 50,
        }}
      >
        <div
          style={{
            width: `${progress * 100}%`,
            height: '100%',
            background: `linear-gradient(90deg, ${COLORS.gold}, ${COLORS.goldLight})`,
            boxShadow: `0 0 14px ${COLORS.gold}`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
