import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONTS, SPRINGS } from '../theme/tokens';
import type { Scene } from '../schemas/storyboard';

type Props = Extract<Scene, { type: 'lingo-word' }> & { isShort: boolean };

type TileState = 'correct' | 'present' | 'absent';

function evaluateGuess(guess: string, answer: string): TileState[] {
  const g = guess.toUpperCase().split('');
  const a = answer.toUpperCase().split('');
  const result: TileState[] = Array(5).fill('absent');
  const remaining: Record<string, number> = {};

  for (let i = 0; i < 5; i++) {
    if (g[i] === a[i]) {
      result[i] = 'correct';
    } else {
      remaining[a[i]] = (remaining[a[i]] ?? 0) + 1;
    }
  }
  for (let i = 0; i < 5; i++) {
    if (result[i] !== 'correct' && (remaining[g[i]] ?? 0) > 0) {
      result[i] = 'present';
      remaining[g[i]] -= 1;
    }
  }
  return result;
}

export const LingoWordCard: React.FC<Props> = ({
  clue,
  answer,
  guesses,
  difficulty = 'MEDIUM',
  durationSec,
  countdownSec = 3.2,
  setupDurSec,
  isShort,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const resolvedSetupSec = setupDurSec ?? Math.max(2.6, durationSec * 0.44);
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

  const tileSize = isShort ? 132 : 108;
  const gap = isShort ? 16 : 14;
  const ansUpper = answer.toUpperCase();

  const clueIn = spring({ frame, fps, config: SPRINGS.crisp });

  return (
    <div
      style={{
        width: '100%',
        maxWidth: isShort ? 920 : 1140,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        gap: isShort ? 26 : 20,
      }}
    >
      {/* Header badge */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          padding: isShort ? '10px 26px' : '8px 22px',
          borderRadius: 999,
          border: `2px solid ${COLORS.green}`,
          backgroundColor: 'rgba(16,185,129,0.14)',
          fontFamily: FONTS.mono,
          fontSize: isShort ? 22 : 18,
          fontWeight: 800,
          color: '#6EE7B7',
          letterSpacing: 3,
        }}
      >
        <span>LINGO · 5 LETTERS</span>
        <span style={{ opacity: 0.4 }}>·</span>
        <span style={{ color: COLORS.goldLight }}>{difficulty}</span>
      </div>

      {/* Clue line */}
      <div
        style={{
          fontFamily: FONTS.serif,
          fontSize: isShort ? 42 : 36,
          fontWeight: 700,
          color: COLORS.text,
          maxWidth: isShort ? 860 : 960,
          lineHeight: 1.24,
          opacity: clueIn,
          transform: `translateY(${(1 - clueIn) * 18}px)`,
        }}
      >
        {clue}
      </div>

      {/* Guess rows (Wordle / Lingo TV Grid) */}
      <div style={{ display: 'flex', flexDirection: 'column', gap }}>
        {guesses.map((guess, rowIdx) => {
          const states = evaluateGuess(guess, ansUpper);
          const rowStart = 8 + rowIdx * 24;
          return (
            <div key={rowIdx} style={{ display: 'flex', gap }}>
              {guess
                .toUpperCase()
                .split('')
                .map((ch, colIdx) => {
                  const flipAt = rowStart + colIdx * 4;
                  const p = spring({ frame: frame - flipAt, fps, config: SPRINGS.punch });
                  const showColor = frame >= flipAt;
                  const st = states[colIdx];
                  const bg = !showColor
                    ? '#111827'
                    : st === 'correct'
                      ? '#10B981'
                      : st === 'present'
                        ? '#F59E0B'
                        : '#334155';
                  const border = !showColor
                    ? '2px solid rgba(248,250,252,0.18)'
                    : st === 'correct'
                      ? '2.5px solid #6EE7B7'
                      : st === 'present'
                        ? `2.5px solid ${COLORS.goldLight}`
                        : '2px solid #475569';
                  return (
                    <div
                      key={colIdx}
                      style={{
                        width: tileSize,
                        height: tileSize,
                        borderRadius: 18,
                        backgroundColor: bg,
                        border,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transform: `scale(${showColor ? Math.max(0.2, p) : 1})`,
                        fontFamily: FONTS.sans,
                        fontSize: Math.round(tileSize * 0.56),
                        fontWeight: 800,
                        color: showColor && st === 'present' ? '#050810' : COLORS.text,
                        boxShadow:
                          showColor && st === 'correct'
                            ? '0 0 24px rgba(16,185,129,0.5)'
                            : undefined,
                      }}
                    >
                      {ch}
                    </div>
                  );
                })}
            </div>
          );
        })}

        {/* Final Answer Row (First letter locked green + 4 pulsing ? slots -> Reveal) */}
        <div style={{ display: 'flex', gap, marginTop: 4 }}>
          {ansUpper.split('').map((ch, colIdx) => {
            const isFirst = colIdx === 0;
            const flipAt = countdownEndFrame + colIdx * 4;
            const isSolved = isFirst || (revealed && frame >= flipAt);
            const p = isSolved
              ? spring({ frame: isFirst ? frame - 4 : frame - flipAt, fps, config: SPRINGS.punch })
              : 1;
            const qPulse = inCountdown ? 0.65 + 0.35 * Math.sin((frame / fps) * Math.PI * 4 + colIdx) : 0.45;

            return (
              <div
                key={colIdx}
                style={{
                  width: tileSize,
                  height: tileSize,
                  borderRadius: 18,
                  background: isSolved
                    ? 'linear-gradient(155deg, #10B981 0%, #059669 100%)'
                    : 'rgba(17,24,39,0.92)',
                  border: isSolved
                    ? '3px solid #A7F3D0'
                    : inCountdown
                      ? `2.5px dashed ${COLORS.red}`
                      : `2.5px dashed ${COLORS.gold}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transform: `scale(${Math.max(0.2, p)})`,
                  fontFamily: FONTS.sans,
                  fontSize: Math.round(tileSize * 0.58),
                  fontWeight: 800,
                  color: isSolved ? '#050810' : `rgba(248,250,252,${qPulse})`,
                  boxShadow: isSolved ? '0 0 32px rgba(16,185,129,0.62)' : undefined,
                }}
              >
                {isSolved ? ch : '?'}
              </div>
            );
          })}
        </div>
      </div>

      {/* Countdown Bar & Color Legend */}
      <div
        style={{
          width: '100%',
          maxWidth: tileSize * 5 + gap * 4,
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
        }}
      >
        <div
          style={{
            width: '100%',
            height: 12,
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
                ? `linear-gradient(90deg, ${COLORS.green}, #6EE7B7)`
                : inCountdown
                  ? `linear-gradient(90deg, ${COLORS.red}, ${COLORS.gold})`
                  : `linear-gradient(90deg, ${COLORS.gold}, ${COLORS.goldLight})`,
            }}
          />
        </div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontFamily: FONTS.mono,
            fontSize: isShort ? 20 : 16,
            color: COLORS.textMuted,
          }}
        >
          <span>🟩 RIGHT SPOT &nbsp; 🟨 WRONG SPOT</span>
          <span style={{ color: inCountdown ? COLORS.red : COLORS.goldLight, fontWeight: 700 }}>
            {revealed ? 'SOLVED!' : inCountdown ? `0:0${secondsLeft}` : 'GUESS ROW 3'}
          </span>
        </div>
      </div>
    </div>
  );
};
