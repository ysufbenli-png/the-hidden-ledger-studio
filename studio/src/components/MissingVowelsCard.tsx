import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONTS, SPRINGS } from '../theme/tokens';
import type { Scene } from '../schemas/storyboard';

type Props = Extract<Scene, { type: 'missing-vowels' }> & { isShort: boolean };

const VOWELS = new Set(['A', 'E', 'I', 'O', 'U']);

export const MissingVowelsCard: React.FC<Props> = ({
  category,
  disemvoweled,
  answer,
  difficulty = 'MEDIUM',
  durationSec,
  countdownSec = 3.0,
  setupDurSec,
  isShort,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const resolvedSetupSec = setupDurSec ?? Math.max(2.2, durationSec * 0.42);
  const setupEndFrame = Math.round(resolvedSetupSec * fps);
  const countdownEndFrame = Math.round((resolvedSetupSec + countdownSec) * fps);

  const inCountdown = frame >= setupEndFrame && frame < countdownEndFrame;
  const revealed = frame >= countdownEndFrame;
  const progress = interpolate(frame, [setupEndFrame, countdownEndFrame], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const secondsLeft = Math.max(
    1,
    Math.ceil(((countdownEndFrame - frame) / Math.max(1, countdownEndFrame - setupEndFrame)) * 3)
  );

  const cardIn = spring({ frame, fps, config: SPRINGS.crisp });
  const answerIn = spring({ frame: frame - countdownEndFrame, fps, config: SPRINGS.punch });
  const pulse = inCountdown ? 1 + 0.03 * Math.sin((frame / fps) * Math.PI * 4) : 1;

  const fontSizePuzzle =
    disemvoweled.length > 14 ? (isShort ? 58 : 66) : isShort ? 74 : 84;
  const fontSizeAnswer =
    answer.length > 14 ? (isShort ? 52 : 62) : isShort ? 70 : 80;

  return (
    <div
      style={{
        width: '100%',
        maxWidth: isShort ? 940 : 1240,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        gap: isShort ? 34 : 28,
      }}
    >
      {/* Only Connect Style Category Ribbon */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 16,
          padding: isShort ? '12px 30px' : '10px 26px',
          borderRadius: 999,
          backgroundColor: 'rgba(56,189,248,0.16)',
          border: `2px solid ${COLORS.blue}`,
          boxShadow: '0 0 28px rgba(56,189,248,0.32)',
        }}
      >
        <span
          style={{
            fontFamily: FONTS.mono,
            fontSize: isShort ? 23 : 19,
            fontWeight: 800,
            color: COLORS.blue,
            letterSpacing: 3,
            textTransform: 'uppercase',
          }}
        >
          {category}
        </span>
        <span style={{ color: 'rgba(248,250,252,0.35)' }}>·</span>
        <span
          style={{
            fontFamily: FONTS.mono,
            fontSize: isShort ? 21 : 17,
            fontWeight: 700,
            color: COLORS.goldLight,
            letterSpacing: 2,
          }}
        >
          {difficulty}
        </span>
      </div>

      {/* Main Puzzle Stage */}
      <div
        style={{
          width: '100%',
          padding: isShort ? '66px 38px' : '58px 60px',
          borderRadius: 30,
          background: 'linear-gradient(160deg, rgba(17,24,39,0.94) 0%, rgba(11,15,25,0.96) 100%)',
          border: `2px solid ${revealed ? COLORS.gold : inCountdown ? COLORS.red : COLORS.blue}`,
          boxShadow: revealed
            ? '0 0 68px rgba(245,158,11,0.34)'
            : inCountdown
              ? '0 0 60px rgba(239,68,68,0.30)'
              : '0 28px 90px rgba(0,0,0,0.65)',
          transform: `translateY(${(1 - cardIn) * 28}px) scale(${pulse})`,
          opacity: cardIn,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 24,
        }}
      >
        <div
          style={{
            fontFamily: FONTS.mono,
            fontSize: isShort ? 22 : 18,
            color: COLORS.textMuted,
            letterSpacing: 4,
            textTransform: 'uppercase',
          }}
        >
          {revealed ? 'MISSING VOWELS RESTORED' : 'READ IT WITHOUT VOWELS (A E I O U)'}
        </div>

        {!revealed ? (
          <div
            style={{
              fontFamily: FONTS.mono,
              fontSize: fontSizePuzzle,
              fontWeight: 800,
              letterSpacing: isShort ? 8 : 10,
              color: COLORS.text,
              lineHeight: 1.25,
              textShadow: '0 0 32px rgba(56,189,248,0.45)',
            }}
          >
            {disemvoweled.toUpperCase()}
          </div>
        ) : (
          <div
            style={{
              fontFamily: FONTS.sans,
              fontSize: fontSizeAnswer,
              fontWeight: 800,
              letterSpacing: 4,
              lineHeight: 1.25,
              transform: `scale(${answerIn})`,
            }}
          >
            {answer
              .toUpperCase()
              .split('')
              .map((ch, idx) => {
                const isVowel = VOWELS.has(ch);
                return (
                  <span
                    key={idx}
                    style={{
                      color: isVowel ? COLORS.goldLight : COLORS.text,
                      textShadow: isVowel ? '0 0 28px rgba(245,158,11,0.85)' : undefined,
                    }}
                  >
                    {ch}
                  </span>
                );
              })}
          </div>
        )}

        {/* Timer indicator */}
        <div
          style={{
            fontFamily: FONTS.mono,
            fontSize: isShort ? 30 : 26,
            fontWeight: 800,
            color: revealed ? COLORS.green : inCountdown ? COLORS.red : COLORS.textDim,
          }}
        >
          {revealed ? '✓ GOT IT?' : inCountdown ? `0:0${secondsLeft}` : 'READY'}
        </div>
      </div>

      {/* Countdown Progress Bar */}
      <div
        style={{
          width: '100%',
          maxWidth: isShort ? 820 : 940,
          height: 14,
          borderRadius: 99,
          backgroundColor: 'rgba(248,250,252,0.10)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: `${revealed ? 100 : progress * 100}%`,
            height: '100%',
            borderRadius: 99,
            background: revealed
              ? `linear-gradient(90deg, ${COLORS.gold}, ${COLORS.goldLight})`
              : inCountdown
                ? `linear-gradient(90deg, ${COLORS.red}, ${COLORS.gold})`
                : `linear-gradient(90deg, ${COLORS.blue}, #7DD3FC)`,
          }}
        />
      </div>
    </div>
  );
};
