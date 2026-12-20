import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { ACCENT_MAP, COLORS, FONTS, SPRINGS } from '../theme/tokens';
import type { Scene } from '../schemas/storyboard';

type HookProps = Extract<Scene, { type: 'hook-title' }> & {
  isShort: boolean;
  bgmStyle?: 'documentary' | 'gameshow' | 'fun-gameshow';
  visualTheme?: 'dark' | 'warm-editorial';
};

export const HookTitle: React.FC<HookProps> = ({
  kicker,
  headline,
  subheadline,
  accent = 'gold',
  isShort,
  bgmStyle = 'documentary',
  visualTheme = 'dark',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isFun = bgmStyle === 'fun-gameshow';
  const isWarm = visualTheme === 'warm-editorial' && !isFun;
  const color = isWarm ? (accent === 'red' ? '#991B1B' : accent === 'green' ? '#065F46' : '#B45309') : ACCENT_MAP[accent].hex;
  const soft = isWarm ? 'rgba(180,83,9,0.12)' : ACCENT_MAP[accent].soft;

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

  if (isFun) {
    return (
      <div
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: isShort ? 920 : 1280,
          padding: isShort ? '64px 36px' : '56px 56px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          gap: isShort ? 34 : 26,
        }}
      >
        {kicker && (
          <div
            style={{
              transform: `scale(${badgeProgress}) rotate(-2deg)`,
              padding: isShort ? '14px 34px' : '12px 30px',
              borderRadius: 999,
              border: '4px solid #FFFFFF',
              backgroundColor: '#FDE047',
              color: '#1E1B4B',
              fontFamily: FONTS.display,
              fontSize: isShort ? 30 : 26,
              fontWeight: 700,
              letterSpacing: 3,
              textTransform: 'uppercase',
              boxShadow: '0 8px 0 rgba(30,27,75,0.28), 0 16px 32px rgba(30,27,75,0.28)',
            }}
          >
            {kicker}
          </div>
        )}

        <h1
          style={{
            margin: 0,
            fontFamily: FONTS.display,
            fontSize: isShort ? 98 : 108,
            fontWeight: 700,
            lineHeight: 1.02,
            color: '#FFFFFF',
            transform: `translateY(${(1 - titleProgress) * 32}px) scale(${0.92 + 0.08 * titleProgress})`,
            opacity: titleProgress,
            textShadow: '0 8px 0 rgba(30,27,75,0.42), 0 18px 34px rgba(30,27,75,0.45)',
            letterSpacing: 0.5,
          }}
        >
          {headline}
        </h1>

        <div
          style={{
            width: `${lineWidth * (isShort ? 0.68 : 0.44)}%`,
            height: 10,
            background: 'linear-gradient(90deg, #FDE047, #FB7185, #34D399)',
            boxShadow: '0 6px 20px rgba(30,27,75,0.32)',
            borderRadius: 999,
            border: '2px solid rgba(255,255,255,0.8)',
          }}
        />

        {subheadline && (
          <div
            style={{
              opacity: subOpacity,
              padding: isShort ? '16px 32px' : '14px 28px',
              borderRadius: 26,
              backgroundColor: 'rgba(30,27,75,0.48)',
              border: '2.5px solid rgba(255,255,255,0.38)',
              boxShadow: '0 10px 26px rgba(30,27,75,0.28)',
            }}
          >
            <p
              style={{
                margin: 0,
                maxWidth: isShort ? 800 : 940,
                fontFamily: FONTS.display,
                fontSize: isShort ? 38 : 32,
                fontWeight: 600,
                lineHeight: 1.28,
                color: '#FFFFFF',
              }}
            >
              {subheadline}
            </p>
          </div>
        )}
      </div>
    );
  }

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
          color: isWarm ? '#1E293B' : COLORS.text,
          transform: `translateY(${(1 - titleProgress) * 34}px)`,
          opacity: titleProgress,
          textShadow: isWarm ? undefined : '0 14px 48px rgba(0,0,0,0.72)',
          letterSpacing: -1,
        }}
      >
        {headline}
      </h1>

      <div
        style={{
          width: `${lineWidth * (isShort ? 0.62 : 0.4)}%`,
          height: 5,
          background: isWarm
            ? `linear-gradient(90deg, transparent, ${color}, #D97706, ${color}, transparent)`
            : `linear-gradient(90deg, transparent, ${color}, ${COLORS.goldLight}, ${color}, transparent)`,
          boxShadow: isWarm ? undefined : `0 0 28px ${color}`,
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
            color: isWarm ? '#475569' : COLORS.textMuted,
            opacity: subOpacity,
          }}
        >
          {subheadline}
        </p>
      )}
    </div>
  );
};
