import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONTS, SPRINGS } from '../theme/tokens';
import type { Scene } from '../schemas/storyboard';

type ChapterProps = Extract<Scene, { type: 'chapter-card' }> & { isShort: boolean };

export const ChapterCard: React.FC<ChapterProps> = ({
  chapterNumber,
  title,
  subtitle,
  isShort,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: SPRINGS.crisp });
  const ruleW = interpolate(frame, [6, 30], [0, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        gap: 20,
        opacity: enter,
        transform: `translateY(${(1 - enter) * 24}px)`,
      }}
    >
      <div
        style={{
          fontFamily: FONTS.mono,
          fontSize: isShort ? 28 : 24,
          color: COLORS.gold,
          letterSpacing: 8,
          textTransform: 'uppercase',
        }}
      >
        {chapterNumber}
      </div>
      <div
        style={{
          width: `${ruleW * 0.4}%`,
          minWidth: 160,
          height: 3,
          backgroundColor: COLORS.gold,
        }}
      />
      <h2
        style={{
          margin: 0,
          fontFamily: FONTS.serif,
          fontSize: isShort ? 74 : 88,
          fontWeight: 700,
          color: COLORS.text,
          maxWidth: 1080,
          lineHeight: 1.08,
        }}
      >
        {title}
      </h2>
      {subtitle && (
        <p
          style={{
            margin: 0,
            fontFamily: FONTS.sans,
            fontSize: isShort ? 32 : 30,
            color: COLORS.textMuted,
            maxWidth: 820,
          }}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
};
