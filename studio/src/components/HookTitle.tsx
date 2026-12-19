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
  const titleProgress = spring({ frame: frame - 3, fps, config: SPRINGS.crisp });
  const lineWidth = interpolate(frame, [6, 26], [0, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const subOpacity = interpolate(frame, [14, 26], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const watermarkScale = interpolate(frame, [0, 150], [0.96, 1.06], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Extract a bold symbol/number for the giant cinema watermark
  const numMatch = headline.match(/\$[\d,.]+[BMK]?|\d+%/);
  const watermark = numMatch ? numMatch[0] : '$';

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        maxWidth: isShort ? 920 : 1280,
        padding: isShort ? '84px 40px' : '72px 64px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        gap: isShort ? 30 : 24,
      }}
    >
      {/* Giant ambient editorial watermark */}
      <div
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: `translate(-50%, -50%) scale(${watermarkScale})`,
          fontFamily: FONTS.serif,
          fontSize: isShort ? 360 : 400,
          fontWeight: 800,
          color: color,
          opacity: 0.055,
          letterSpacing: -12,
          whiteSpace: 'nowrap',
          pointerEvents: 'none',
          userSelect: 'none',
        }}
      >
        {watermark}
      </div>

      {/* Subtle cinema viewfinder corner brackets */}
      {[
        { top: 0, left: 0, borderTop: `2px solid ${color}`, borderLeft: `2px solid ${color}` },
        { top: 0, right: 0, borderTop: `2px solid ${color}`, borderRight: `2px solid ${color}` },
        { bottom: 0, left: 0, borderBottom: `2px solid ${color}`, borderLeft: `2px solid ${color}` },
        { bottom: 0, right: 0, borderBottom: `2px solid ${color}`, borderRight: `2px solid ${color}` },
      ].map((pos, idx) => (
        <div
          key={idx}
          style={{
            position: 'absolute',
            width: 34,
            height: 34,
            opacity: badgeProgress * 0.55,
            ...pos,
          }}
        />
      ))}

      {kicker && (
        <div
          style={{
            transform: `scale(${badgeProgress})`,
            padding: isShort ? '12px 28px' : '9px 24px',
            borderRadius: 999,
            border: `1.5px solid ${color}`,
            backgroundColor: soft,
            color,
            fontFamily: FONTS.mono,
            fontSize: isShort ? 23 : 19,
            fontWeight: 700,
            letterSpacing: 3.5,
            textTransform: 'uppercase',
            boxShadow: `0 0 28px ${soft}`,
          }}
        >
          {kicker}
        </div>
      )}

      <h1
        style={{
          margin: 0,
          fontFamily: FONTS.serif,
          fontSize: isShort ? 88 : 96,
          fontWeight: 800,
          lineHeight: 1.05,
          color: COLORS.text,
          transform: `translateY(${(1 - titleProgress) * 34}px)`,
          opacity: titleProgress,
          textShadow: '0 14px 48px rgba(0,0,0,0.72)',
          letterSpacing: -1,
        }}
      >
        {headline}
      </h1>

      <div
        style={{
          width: `${lineWidth * (isShort ? 0.62 : 0.4)}%`,
          height: 5,
          background: `linear-gradient(90deg, transparent, ${color}, ${COLORS.goldLight}, ${color}, transparent)`,
          boxShadow: `0 0 28px ${color}`,
          borderRadius: 4,
        }}
      />

      {subheadline && (
        <p
          style={{
            margin: 0,
            maxWidth: isShort ? 820 : 960,
            fontFamily: FONTS.sans,
            fontSize: isShort ? 36 : 31,
            fontWeight: 500,
            lineHeight: 1.38,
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
