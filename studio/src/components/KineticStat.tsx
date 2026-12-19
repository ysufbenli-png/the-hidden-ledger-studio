import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { ACCENT_MAP, COLORS, FONTS, SPRINGS } from '../theme/tokens';
import type { Scene } from '../schemas/storyboard';

type StatProps = Extract<Scene, { type: 'kinetic-stat' }> & { isShort: boolean };

export const KineticStat: React.FC<StatProps> = ({
  label,
  value,
  prefix = '',
  suffix = '',
  decimals = 0,
  caption,
  comparisonPct,
  comparisonLabel,
  accent = 'gold',
  isShort,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const color = ACCENT_MAP[accent].hex;
  const soft = ACCENT_MAP[accent].soft;

  const enter = spring({ frame, fps, config: SPRINGS.crisp });
  const countProgress = interpolate(frame, [4, 38], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const eased = 1 - Math.pow(1 - countProgress, 3);
  const currentValue = (value * eased).toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

  const barWidth =
    comparisonPct !== undefined
      ? interpolate(frame, [18, 48], [0, comparisonPct], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;

  return (
    <div
      style={{
        width: '100%',
        maxWidth: isShort ? 920 : 1160,
        padding: isShort ? '64px 48px' : '58px 72px',
        borderRadius: 28,
        backgroundColor: 'rgba(17, 24, 39, 0.86)',
        border: `1.5px solid ${COLORS.border}`,
        boxShadow: `0 24px 80px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.06)`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        gap: 24,
        transform: `translateY(${(1 - enter) * 36}px) scale(${0.95 + enter * 0.05})`,
        opacity: enter,
      }}
    >
      <div
        style={{
          fontFamily: FONTS.mono,
          fontSize: isShort ? 26 : 22,
          color: COLORS.textMuted,
          letterSpacing: 3,
          textTransform: 'uppercase',
        }}
      >
        {label}
      </div>

      <div
        style={{
          fontFamily: FONTS.sans,
          fontSize: isShort ? 132 : 148,
          fontWeight: 800,
          lineHeight: 1,
          color,
          textShadow: `0 0 42px ${soft}`,
          letterSpacing: -3,
        }}
      >
        {prefix}
        {currentValue}
        {suffix}
      </div>

      {caption && (
        <div
          style={{
            fontFamily: FONTS.sans,
            fontSize: isShort ? 34 : 30,
            lineHeight: 1.38,
            color: COLORS.text,
            maxWidth: 780,
          }}
        >
          {caption}
        </div>
      )}

      {comparisonPct !== undefined && (
        <div style={{ width: '100%', maxWidth: 760, marginTop: 12 }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontFamily: FONTS.mono,
              fontSize: isShort ? 22 : 18,
              color: COLORS.textMuted,
              marginBottom: 10,
            }}
          >
            <span>{comparisonLabel ?? 'Share'}</span>
            <span style={{ color }}>{Math.round(barWidth)}%</span>
          </div>
          <div
            style={{
              width: '100%',
              height: 18,
              borderRadius: 99,
              backgroundColor: 'rgba(248,250,252,0.08)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${barWidth}%`,
                height: '100%',
                borderRadius: 99,
                background: `linear-gradient(90deg, ${color}, #FDE68A)`,
                boxShadow: `0 0 18px ${color}`,
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};
