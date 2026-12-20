import React from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONTS, SPRINGS } from '../theme/tokens';
import type { Scene } from '../schemas/storyboard';

type SplitProps = Extract<Scene, { type: 'split-compare' }> & {
  isShort: boolean;
  visualTheme?: 'dark' | 'warm-editorial';
};

export const SplitCompare: React.FC<SplitProps> = ({
  title,
  leftTitle,
  leftValue,
  leftDetail,
  rightTitle,
  rightValue,
  rightDetail,
  isShort,
  visualTheme = 'dark',
}) => {
  const isWarm = visualTheme === 'warm-editorial';
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const leftIn = spring({ frame, fps, config: SPRINGS.crisp });
  const vsIn = spring({ frame: frame - 6, fps, config: SPRINGS.punch });
  const rightIn = spring({ frame: frame - 10, fps, config: SPRINGS.punch });

  return (
    <div
      style={{
        width: '100%',
        maxWidth: isShort ? 920 : 1220,
        display: 'flex',
        flexDirection: 'column',
        gap: isShort ? 26 : 34,
        alignItems: 'center',
      }}
    >
      {title && (
        <div
          style={{
            fontFamily: FONTS.serif,
            fontSize: isShort ? 50 : 54,
            fontWeight: 800,
            color: isWarm ? '#1E293B' : COLORS.text,
            textAlign: 'center',
          }}
        >
          {title}
        </div>
      )}

      <div
        style={{
          position: 'relative',
          width: '100%',
          display: 'grid',
          gridTemplateColumns: isShort ? '1fr' : '1fr 1fr',
          gap: isShort ? 34 : 36,
          alignItems: 'center',
        }}
      >
        {/* Left card */}
        <div
          style={{
            padding: isShort ? '48px 40px' : '58px 46px',
            borderRadius: 26,
            background: isWarm
              ? '#FFFFFF'
              : 'linear-gradient(160deg, rgba(30,41,59,0.82) 0%, rgba(15,23,42,0.88) 100%)',
            border: isWarm ? '2px solid #D6CCC0' : `1.5px solid ${COLORS.border}`,
            boxShadow: isWarm ? '0 16px 38px rgba(30,41,59,0.09)' : undefined,
            transform: `translateX(${(1 - leftIn) * -36}px)`,
            opacity: leftIn,
            textAlign: 'center',
          }}
        >
          <div
            style={{
              fontFamily: FONTS.mono,
              fontSize: 22,
              color: isWarm ? '#64748B' : COLORS.textMuted,
              letterSpacing: 3,
              textTransform: 'uppercase',
              marginBottom: 14,
              fontWeight: 700,
            }}
          >
            {leftTitle}
          </div>
          <div
            style={{
              fontFamily: FONTS.sans,
              fontSize: isShort ? 84 : 88,
              fontWeight: 800,
              color: isWarm ? '#1E293B' : COLORS.textMuted,
              marginBottom: 12,
            }}
          >
            {leftValue}
          </div>
          {leftDetail && (
            <div style={{ fontFamily: FONTS.sans, fontSize: 26, color: isWarm ? '#475569' : COLORS.textDim }}>
              {leftDetail}
            </div>
          )}
        </div>

        {/* Floating VS divider badge */}
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            transform: `translate(-50%, -50%) scale(${vsIn})`,
            width: isShort ? 74 : 78,
            height: isShort ? 74 : 78,
            borderRadius: '50%',
            backgroundColor: isWarm ? '#1E293B' : COLORS.bgDeep,
            border: `2.5px solid ${isWarm ? '#D97706' : COLORS.gold}`,
            boxShadow: isWarm ? '0 10px 24px rgba(30,41,59,0.22)' : `0 0 32px rgba(245,158,11,0.55)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: FONTS.mono,
            fontSize: 24,
            fontWeight: 800,
            color: COLORS.goldLight,
            zIndex: 10,
          }}
        >
          VS
        </div>

        {/* Right reality card */}
        <div
          style={{
            padding: isShort ? '48px 40px' : '58px 46px',
            borderRadius: 26,
            background: isWarm
              ? '#FFFFFF'
              : 'linear-gradient(160deg, rgba(245,158,11,0.16) 0%, rgba(15,23,42,0.92) 100%)',
            border: `2.5px solid ${isWarm ? '#059669' : COLORS.gold}`,
            boxShadow: isWarm
              ? '0 20px 44px rgba(5,150,105,0.16)'
              : `0 0 60px rgba(245,158,11,0.28)`,
            transform: `translateX(${(1 - rightIn) * 36}px) scale(${0.96 + rightIn * 0.04})`,
            opacity: rightIn,
            textAlign: 'center',
          }}
        >
          <div
            style={{
              fontFamily: FONTS.mono,
              fontSize: 22,
              color: isWarm ? '#059669' : COLORS.goldLight,
              letterSpacing: 3,
              textTransform: 'uppercase',
              marginBottom: 14,
              fontWeight: 700,
            }}
          >
            {rightTitle}
          </div>
          <div
            style={{
              fontFamily: FONTS.sans,
              fontSize: isShort ? 88 : 92,
              fontWeight: 800,
              color: isWarm ? '#065F46' : COLORS.gold,
              textShadow: isWarm ? undefined : `0 0 32px rgba(245,158,11,0.45)`,
              marginBottom: 12,
            }}
          >
            {rightValue}
          </div>
          {rightDetail && (
            <div style={{ fontFamily: FONTS.sans, fontSize: 26, color: isWarm ? '#334155' : COLORS.text, fontWeight: 500 }}>
              {rightDetail}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
