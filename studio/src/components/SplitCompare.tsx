import React from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONTS, SPRINGS } from '../theme/tokens';
import type { Scene } from '../schemas/storyboard';

type SplitProps = Extract<Scene, { type: 'split-compare' }> & { isShort: boolean };

export const SplitCompare: React.FC<SplitProps> = ({
  title,
  leftTitle,
  leftValue,
  leftDetail,
  rightTitle,
  rightValue,
  rightDetail,
  isShort,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const leftIn = spring({ frame, fps, config: SPRINGS.crisp });
  const rightIn = spring({ frame: frame - 10, fps, config: SPRINGS.punch });

  return (
    <div
      style={{
        width: '100%',
        maxWidth: isShort ? 920 : 1220,
        display: 'flex',
        flexDirection: 'column',
        gap: 32,
        alignItems: 'center',
      }}
    >
      {title && (
        <div
          style={{
            fontFamily: FONTS.serif,
            fontSize: isShort ? 48 : 52,
            fontWeight: 700,
            color: COLORS.text,
            textAlign: 'center',
          }}
        >
          {title}
        </div>
      )}

      <div
        style={{
          width: '100%',
          display: 'grid',
          gridTemplateColumns: isShort ? '1fr' : '1fr 1fr',
          gap: 28,
        }}
      >
        <div
          style={{
            padding: isShort ? '46px 40px' : '56px 46px',
            borderRadius: 24,
            backgroundColor: 'rgba(17,24,39,0.82)',
            border: `1.5px solid ${COLORS.border}`,
            transform: `translateX(${(1 - leftIn) * -36}px)`,
            opacity: leftIn,
            textAlign: 'center',
          }}
        >
          <div
            style={{
              fontFamily: FONTS.mono,
              fontSize: 22,
              color: COLORS.textMuted,
              letterSpacing: 3,
              textTransform: 'uppercase',
              marginBottom: 16,
            }}
          >
            {leftTitle}
          </div>
          <div
            style={{
              fontFamily: FONTS.sans,
              fontSize: isShort ? 78 : 82,
              fontWeight: 800,
              color: COLORS.textMuted,
              marginBottom: 14,
            }}
          >
            {leftValue}
          </div>
          {leftDetail && (
            <div style={{ fontFamily: FONTS.sans, fontSize: 26, color: COLORS.textDim }}>
              {leftDetail}
            </div>
          )}
        </div>

        <div
          style={{
            padding: isShort ? '46px 40px' : '56px 46px',
            borderRadius: 24,
            backgroundColor: 'rgba(245,158,11,0.10)',
            border: `2px solid ${COLORS.gold}`,
            boxShadow: `0 0 48px rgba(245,158,11,0.22)`,
            transform: `translateX(${(1 - rightIn) * 36}px) scale(${0.96 + rightIn * 0.04})`,
            opacity: rightIn,
            textAlign: 'center',
          }}
        >
          <div
            style={{
              fontFamily: FONTS.mono,
              fontSize: 22,
              color: COLORS.gold,
              letterSpacing: 3,
              textTransform: 'uppercase',
              marginBottom: 16,
            }}
          >
            {rightTitle}
          </div>
          <div
            style={{
              fontFamily: FONTS.sans,
              fontSize: isShort ? 78 : 82,
              fontWeight: 800,
              color: COLORS.gold,
              marginBottom: 14,
            }}
          >
            {rightValue}
          </div>
          {rightDetail && (
            <div style={{ fontFamily: FONTS.sans, fontSize: 26, color: COLORS.text }}>
              {rightDetail}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
