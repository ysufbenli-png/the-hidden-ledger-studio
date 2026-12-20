import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONTS, SPRINGS } from '../theme/tokens';
import type { Scene } from '../schemas/storyboard';

type Props = Extract<Scene, { type: 'kelime-oyunu' }> & { isShort: boolean };

const DIFF_COLOR: Record<string, string> = {
  EASY: COLORS.green,
  MEDIUM: COLORS.gold,
  HARD: '#F97316',
  'ONLY 1%': COLORS.red,
};

export const KelimeOyunuCard: React.FC<Props> = ({
  clue,
  answer,
  revealOrder,
  difficulty = 'MEDIUM',
  durationSec,
  countdownSec = 3.0,
  setupDurSec,
  isShort,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const letters = answer.toUpperCase().split('');
  const maxBoardW = isShort ? 920 : 1240;
  const gap = letters.length > 8 ? 8 : 12;
  const tileW = Math.min(isShort ? 96 : 104, Math.floor((maxBoardW - gap * (letters.length - 1)) / letters.length));
  const tileH = Math.round(tileW * 1.18);

  const resolvedSetupSec = setupDurSec ?? Math.max(2.4, durationSec * 0.42);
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

  // Reveal hint letters evenly across the countdown window
  const hintRevealFrame = (orderIdx: number) =>
    setupEndFrame + Math.round(((orderIdx + 0.35) / (revealOrder.length + 0.35)) * (countdownEndFrame - setupEndFrame));

  const diffColor = DIFF_COLOR[difficulty] ?? COLORS.gold;
  const clueIn = spring({ frame, fps, config: SPRINGS.crisp });
  const badgeIn = spring({ frame, fps, config: SPRINGS.punch });

  return (
    <div
      style={{
        width: '100%',
        maxWidth: isShort ? 940 : 1280,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        gap: isShort ? 34 : 28,
      }}
    >
      {/* Difficulty + Countdown Badge */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, transform: `scale(${badgeIn})` }}>
        <div
          style={{
            padding: isShort ? '12px 26px' : '10px 24px',
            borderRadius: 999,
            border: `2px solid ${diffColor}`,
            backgroundColor: 'rgba(11,15,25,0.85)',
            color: diffColor,
            fontFamily: FONTS.mono,
            fontSize: isShort ? 23 : 20,
            fontWeight: 700,
            letterSpacing: 3,
            boxShadow: `0 0 26px ${diffColor}44`,
          }}
        >
          {difficulty}
        </div>
        <div
          style={{
            padding: isShort ? '12px 24px' : '10px 22px',
            borderRadius: 999,
            border: `2px solid ${inCountdown ? COLORS.red : COLORS.border}`,
            backgroundColor: inCountdown ? 'rgba(239,68,68,0.18)' : 'rgba(17,24,39,0.85)',
            color: inCountdown ? COLORS.red : COLORS.textMuted,
            fontFamily: FONTS.mono,
            fontSize: isShort ? 23 : 20,
            fontWeight: 800,
          }}
        >
          {revealed ? 'SOLVED' : inCountdown ? `0:0${secondsLeft}` : `${letters.length} LETTERS`}
        </div>
      </div>

      {/* Clue Studio Box */}
      <div
        style={{
          width: '100%',
          padding: isShort ? '40px 40px' : '34px 54px',
          borderRadius: 26,
          background: 'linear-gradient(160deg, rgba(22,31,51,0.94) 0%, rgba(11,15,25,0.94) 100%)',
          border: `1.5px solid ${COLORS.border}`,
          boxShadow: '0 26px 80px rgba(0,0,0,0.62)',
          transform: `translateY(${(1 - clueIn) * 26}px)`,
          opacity: clueIn,
        }}
      >
        <div
          style={{
            fontFamily: FONTS.mono,
            fontSize: isShort ? 20 : 17,
            color: COLORS.gold,
            letterSpacing: 3.5,
            marginBottom: 14,
            fontWeight: 700,
          }}
        >
          WORD GAME · LETTER REVEAL
        </div>
        <div
          style={{
            fontFamily: FONTS.serif,
            fontSize: isShort ? 44 : 42,
            fontWeight: 700,
            lineHeight: 1.24,
            color: COLORS.text,
          }}
        >
          {clue}
        </div>
      </div>

      {/* 3D Flip Letter Board */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap,
          flexWrap: 'nowrap',
          marginTop: 6,
        }}
      >
        {letters.map((ch, idx) => {
          if (ch === ' ') {
            return <div key={idx} style={{ width: Math.round(tileW * 0.45) }} />;
          }
          const orderPos = revealOrder.indexOf(idx);
          const isHintShown = orderPos !== -1 && frame >= hintRevealFrame(orderPos);
          const tileRevealFrame = revealed
            ? countdownEndFrame + Math.min(idx, 8)
            : isHintShown
              ? hintRevealFrame(orderPos)
              : -1;
          const isOpen = tileRevealFrame !== -1 && frame >= tileRevealFrame;
          const flipSpring = isOpen
            ? spring({ frame: frame - tileRevealFrame, fps, config: SPRINGS.punch })
            : 0;
          const scaleX = isOpen ? Math.max(0.15, flipSpring) : 1;

          const bg = revealed
            ? 'linear-gradient(160deg, #10B981 0%, #059669 100%)'
            : isHintShown
              ? `linear-gradient(160deg, ${COLORS.goldLight} 0%, ${COLORS.gold} 100%)`
              : 'linear-gradient(160deg, #1E293B 0%, #0F172A 100%)';

          const border = revealed
            ? '2.5px solid #6EE7B7'
            : isHintShown
              ? `2.5px solid ${COLORS.goldLight}`
              : '2px solid rgba(248,250,252,0.18)';

          const shadow = revealed
            ? '0 0 28px rgba(16,185,129,0.55)'
            : isHintShown
              ? '0 0 26px rgba(245,158,11,0.55)'
              : '0 10px 24px rgba(0,0,0,0.45)';

          return (
            <div
              key={idx}
              style={{
                width: tileW,
                height: tileH,
                borderRadius: 16,
                background: bg,
                border,
                boxShadow: shadow,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transform: `scaleX(${scaleX}) translateY(${isOpen ? (1 - flipSpring) * -10 : 0}px)`,
                fontFamily: FONTS.sans,
                fontSize: Math.round(tileW * 0.58),
                fontWeight: 800,
                color: isOpen ? '#050810' : 'rgba(248,250,252,0.22)',
              }}
            >
              {isOpen ? ch : ''}
            </div>
          );
        })}
      </div>

      {/* Countdown Bar */}
      <div
        style={{
          width: '100%',
          maxWidth: isShort ? 820 : 940,
          height: 14,
          borderRadius: 99,
          backgroundColor: 'rgba(248,250,252,0.10)',
          overflow: 'hidden',
          border: '1px solid rgba(248,250,252,0.08)',
        }}
      >
        <div
          style={{
            width: `${revealed ? 100 : progress * 100}%`,
            height: '100%',
            borderRadius: 99,
            background: revealed
              ? `linear-gradient(90deg, ${COLORS.green}, #6EE7B7)`
              : inCountdown
                ? `linear-gradient(90deg, ${COLORS.red}, ${COLORS.gold})`
                : `linear-gradient(90deg, ${COLORS.gold}, ${COLORS.goldLight})`,
            boxShadow: inCountdown
              ? `0 0 20px ${COLORS.red}`
              : revealed
                ? `0 0 20px ${COLORS.green}`
                : undefined,
          }}
        />
      </div>
    </div>
  );
};
