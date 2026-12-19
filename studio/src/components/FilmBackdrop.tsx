import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { COLORS } from '../theme/tokens';

export const FilmBackdrop: React.FC<{ isShort?: boolean }> = ({ isShort = false }) => {
  const frame = useCurrentFrame();
  const glowShift = interpolate(frame % 240, [0, 120, 240], [0, 40, 0]);
  const gridOffset = (frame * 0.25) % 80;

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.bgDeep, overflow: 'hidden' }}>
      {/* Base vertical gradient */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${50 + glowShift * 0.15}% ${isShort ? 36 : 42}%, rgba(245,158,11,0.11) 0%, rgba(11,15,25,0.92) 48%, ${COLORS.bgDeep} 100%)`,
        }}
      />

      {/* Secondary cool depth glow */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${isShort ? 80 : 85}% 85%, rgba(56,189,248,0.08) 0%, transparent 45%)`,
        }}
      />

      {/* Subtle blueprint grid */}
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(rgba(248,250,252,0.032) 1px, transparent 1px), linear-gradient(90deg, rgba(248,250,252,0.032) 1px, transparent 1px)`,
          backgroundSize: '80px 80px',
          backgroundPosition: `${gridOffset}px ${gridOffset * 0.6}px`,
        }}
      />

      {/* Vignette */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse at center, transparent 48%, rgba(3, 6, 12, 0.72) 100%)',
        }}
      />

      {/* Subtle editorial SVG noise texture */}
      <AbsoluteFill style={{ opacity: 0.045, mixBlendMode: 'overlay' }}>
        <svg width="100%" height="100%">
          <filter id="ledger-grain">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.82"
              numOctaves="2"
              seed={Math.floor(frame / 3)}
            />
          </filter>
          <rect width="100%" height="100%" filter="url(#ledger-grain)" />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
