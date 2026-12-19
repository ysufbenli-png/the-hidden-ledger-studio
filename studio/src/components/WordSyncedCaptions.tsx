import React, { useMemo } from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONTS, SPRINGS } from '../theme/tokens';
import type { WordTimestamp } from '../schemas/storyboard';

interface CaptionsProps {
  words?: WordTimestamp[];
  isShort: boolean;
}

const END_PUNCT = /[.!?—:;]$/;

/**
 * Group words into natural broadcast phrases so sentences never bleed awkwardly
 * (e.g. prevents "$519 a year. Your" inside the same caption card).
 */
function buildPhrases(words: WordTimestamp[], maxWords: number): { words: WordTimestamp[]; start: number; end: number }[] {
  const phrases: { words: WordTimestamp[]; start: number; end: number }[] = [];
  let bucket: WordTimestamp[] = [];

  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    bucket.push(w);
    const hitPunct = END_PUNCT.test(w.word.trim());
    const nextGap = i < words.length - 1 ? words[i + 1].start - w.end : 0;
    const hitPause = nextGap > 0.35;

    if (bucket.length >= maxWords || hitPunct || hitPause) {
      phrases.push({
        words: bucket,
        start: bucket[0].start,
        end: bucket[bucket.length - 1].end,
      });
      bucket = [];
    }
  }

  if (bucket.length > 0) {
    phrases.push({
      words: bucket,
      start: bucket[0].start,
      end: bucket[bucket.length - 1].end,
    });
  }

  return phrases;
}

export const WordSyncedCaptions: React.FC<CaptionsProps> = ({ words, isShort }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const phrases = useMemo(() => {
    if (!words || words.length === 0) return [];
    return buildPhrases(words, isShort ? 4 : 7);
  }, [words, isShort]);

  if (phrases.length === 0) return null;

  const currentTime = frame / fps;
  const activePhrase = phrases.find(
    (p) => currentTime >= p.start - 0.04 && currentTime <= p.end + 0.22
  );
  if (!activePhrase) return null;

  const phraseFrame = Math.max(0, Math.round((currentTime - activePhrase.start) * fps));
  const pillEnter = spring({ frame: phraseFrame, fps, config: SPRINGS.punch });

  return (
    <div
      style={{
        position: 'absolute',
        bottom: isShort ? 168 : 54,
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
          padding: isShort ? '16px 30px' : '12px 26px',
          borderRadius: 18,
          backgroundColor: 'rgba(5, 8, 16, 0.88)',
          border: `1.5px solid rgba(248, 250, 252, 0.14)`,
          boxShadow: '0 14px 44px rgba(0,0,0,0.68)',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          alignItems: 'center',
          gap: isShort ? '8px 14px' : '6px 12px',
          transform: `translateY(${(1 - pillEnter) * 8}px) scale(${0.96 + pillEnter * 0.04})`,
        }}
      >
        {activePhrase.words.map((w, i) => {
          const isCurrent = currentTime >= w.start - 0.03 && currentTime <= w.end + 0.08;
          const isPast = currentTime > w.end + 0.08;
          return (
            <span
              key={`${w.start}-${i}`}
              style={{
                fontFamily: FONTS.sans,
                fontSize: isShort ? 46 : 30,
                fontWeight: isCurrent ? 800 : 600,
                color: isCurrent ? COLORS.goldLight : isPast ? COLORS.text : 'rgba(248,250,252,0.62)',
                transform: isCurrent ? 'scale(1.09)' : 'scale(1)',
                display: 'inline-block',
                textShadow: isCurrent ? `0 0 22px rgba(245,158,11,0.65)` : undefined,
                padding: isCurrent ? '0 3px' : 0,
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
