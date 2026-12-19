import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { ACCENT_MAP, COLORS, FONTS, SPRINGS } from '../theme/tokens';
import type { Scene } from '../schemas/storyboard';

type HookProps = Extract<Scene, { type: 'hook-title' }> & { isShort: boolean };

export const HookTitle: React.FC<HookProps> = ({
  kicker,
  headline,
  subheadline,
  accent = 'gold',
  isShort,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const color = ACCENT_MAP[accent].hex;
  const soft = ACCENT_MAP[accent].soft;

  const badgeProgress = spring({ frame, fps, config: SPRINGS.punch });
  const titleProgress = spring({ frame: frame - 4, fps, config: SPRINGS.crisp });
  const lineWidth = interpolate(frame, [8, 28], [0, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const subOpacity = interpolate(frame, [16, 28], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        width: '100%',
        maxWidth: isShort ? 920 : 1280,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        gap: isShort ? 28 : 24,
      }}
    >
      {kicker && (
        <div
          style={{
            transform: `scale(${badgeProgress})`,
            padding: isShort ? '12px 26px' : '9px 22px',
            borderRadius: 999,
            border: `1.5px solid ${color}`,
            backgroundColor: soft,
            color,
            fontFamily: FONTS.mono,
            fontSize: isShort ? 24 : 20,
            fontWeight: 700,
            letterSpacing: 3,
            textTransform: 'uppercase',
          }}
        >
          {kicker}
        </div>
      )}

      <h1
        style={{
          margin: 0,
          fontFamily: FONTS.serif,
          fontSize: isShort ? 82 : 94,
          fontWeight: 700,
          lineHeight: 1.06,
          color: COLORS.text,
          transform: `translateY(${(1 - titleProgress) * 40}px)`,
          opacity: titleProgress,
          textShadow: '0 10px 40px rgba(0,0,0,0.6)',
        }}
      >
        {headline}
      </h1>

      <div
        style={{
          width: `${lineWidth * (isShort ? 0.55 : 0.35)}%`,
          height: 5,
          backgroundColor: color,
          boxShadow: `0 0 24px ${color}`,
          borderRadius: 4,
        }}
      />

      {subheadline && (
        <p
          style={{
            margin: 0,
            maxWidth: isShort ? 820 : 960,
            fontFamily: FONTS.sans,
            fontSize: isShort ? 34 : 30,
            lineHeight: 1.4,
            color: COLORS.textMuted,
            opacity: subOpacity,
          }}
        >
          {subheadline}
        </p>
      )}
    </div>
  );
};
