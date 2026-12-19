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
  const countProgress = interpolate(frame, [3, 36], [0, 1], {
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
      ? interpolate(frame, [16, 46], [0, comparisonPct], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;

  // Orbital SVG ring progress
  const ringPct = comparisonPct ?? 78;
  const ringR = 195;
  const ringCircumference = 2 * Math.PI * ringR;
  const ringOffset = ringCircumference * (1 - (ringPct / 100) * eased);

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        maxWidth: isShort ? 920 : 1160,
        padding: isShort ? '68px 48px' : '60px 72px',
        borderRadius: 30,
        background: 'linear-gradient(160deg, rgba(17,24,39,0.92) 0%, rgba(11,15,25,0.94) 100%)',
        border: `1.5px solid ${COLORS.border}`,
        boxShadow: `0 28px 90px rgba(0,0,0,0.62), inset 0 1px 0 rgba(255,255,255,0.08)`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        gap: 24,
        overflow: 'hidden',
        transform: `translateY(${(1 - enter) * 32}px) scale(${0.95 + enter * 0.05})`,
        opacity: enter,
      }}
    >
      {/* Orbital background gauge ring */}
      <svg
        width={440}
        height={440}
        viewBox="0 0 440 440"
        style={{
          position: 'absolute',
          top: '44%',
          left: '50%',
          transform: 'translate(-50%, -50%) rotate(-90deg)',
          opacity: 0.28,
          pointerEvents: 'none',
        }}
      >
        <circle
          cx={220}
          cy={220}
          r={ringR}
          fill="none"
          stroke="rgba(248,250,252,0.12)"
          strokeWidth={10}
        />
        <circle
          cx={220}
          cy={220}
          r={ringR}
          fill="none"
          stroke={color}
          strokeWidth={10}
          strokeLinecap="round"
          strokeDasharray={ringCircumference}
          strokeDashoffset={ringOffset}
          style={{ filter: `drop-shadow(0 0 16px ${color})` }}
        />
      </svg>

      <div
        style={{
          position: 'relative',
          fontFamily: FONTS.mono,
          fontSize: isShort ? 25 : 21,
          color: COLORS.textMuted,
          letterSpacing: 3.5,
          textTransform: 'uppercase',
        }}
      >
        {label}
      </div>

      <div
        style={{
          position: 'relative',
          fontFamily: FONTS.sans,
          fontSize: isShort ? 138 : 152,
          fontWeight: 800,
          lineHeight: 1,
          color,
          textShadow: `0 0 52px ${soft}`,
          letterSpacing: -4,
        }}
      >
        {prefix}
        {currentValue}
        {suffix}
      </div>

      {caption && (
        <div
          style={{
            position: 'relative',
            fontFamily: FONTS.sans,
            fontSize: isShort ? 34 : 30,
            lineHeight: 1.4,
            color: COLORS.text,
            maxWidth: 780,
          }}
        >
          {caption}
        </div>
      )}

      {comparisonPct !== undefined && (
        <div style={{ position: 'relative', width: '100%', maxWidth: 760, marginTop: 12 }}>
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
            <span style={{ color, fontWeight: 700 }}>{Math.round(barWidth)}%</span>
          </div>
          <div
            style={{
              width: '100%',
              height: 20,
              borderRadius: 99,
              backgroundColor: 'rgba(248,250,252,0.08)',
              overflow: 'hidden',
              border: '1px solid rgba(248,250,252,0.06)',
            }}
          >
            <div
              style={{
                width: `${barWidth}%`,
                height: '100%',
                borderRadius: 99,
                background: `linear-gradient(90deg, ${color}, ${COLORS.goldLight})`,
                boxShadow: `0 0 22px ${color}`,
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};
