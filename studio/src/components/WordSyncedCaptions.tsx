import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONTS } from '../theme/tokens';
import type { WordTimestamp } from '../schemas/storyboard';

interface CaptionsProps {
  words?: WordTimestamp[];
  isShort: boolean;
}

export const WordSyncedCaptions: React.FC<CaptionsProps> = ({ words, isShort }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (!words || words.length === 0) return null;

  const currentTime = frame / fps;
  const activeIdx = words.findIndex((w) => currentTime >= w.start && currentTime <= w.end + 0.12);
  if (activeIdx === -1) return null;

  const groupSize = isShort ? 4 : 7;
  const chunkStart = Math.floor(activeIdx / groupSize) * groupSize;
  const chunk = words.slice(chunkStart, chunkStart + groupSize);

  return (
    <div
      style={{
        position: 'absolute',
        bottom: isShort ? 175 : 58,
        left: isShort ? 48 : 120,
        right: isShort ? 48 : 120,
        display: 'flex',
        justifyContent: 'center',
        zIndex: 40,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          padding: isShort ? '16px 28px' : '12px 26px',
          borderRadius: 16,
          backgroundColor: 'rgba(6, 9, 17, 0.84)',
          border: `1px solid ${COLORS.border}`,
          backdropFilter: 'blur(8px)',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: isShort ? '8px 14px' : '6px 12px',
          boxShadow: '0 12px 40px rgba(0,0,0,0.55)',
        }}
      >
        {chunk.map((w, i) => {
          const globalIdx = chunkStart + i;
          const isCurrent = globalIdx === activeIdx;
          return (
            <span
              key={`${w.start}-${globalIdx}`}
              style={{
                fontFamily: FONTS.sans,
                fontSize: isShort ? 44 : 30,
                fontWeight: isCurrent ? 800 : 600,
                color: isCurrent ? COLORS.gold : COLORS.text,
                transform: isCurrent ? 'scale(1.06)' : 'scale(1)',
                display: 'inline-block',
                textShadow: isCurrent ? `0 0 18px ${COLORS.goldSoft}` : undefined,
              }}
            >
              {w.word}
            </span>
          );
        })}
      </div>
    </div>
  );
};
