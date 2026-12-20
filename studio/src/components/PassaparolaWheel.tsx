import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { FONTS, SPRINGS } from '../theme/tokens';
import type { Scene } from '../schemas/storyboard';

type WheelSceneProps = Extract<Scene, { type: 'passaparola-wheel' }> & {
  isShort: boolean;
  computedPriorStates?: Record<string, 'correct' | 'wrong'>;
};

const CONFETTI_COLORS = ['#FDE047', '#FB7185', '#4ADE80', '#38BDF8', '#F472B6', '#FFFFFF'];

export const PassaparolaWheel: React.FC<WheelSceneProps> = ({
  wheelLetters,
  letter,
  priorStates = {},
  computedPriorStates,
  question,
  guessedAnswer,
  correctAnswer,
  outcome,
  category = 'PASSAPAROLA',
  countdownSec = 1.8,
  setupDurSec,
  isShort,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const resolvedStates: Record<string, 'correct' | 'wrong'> = {
    ...priorStates,
    ...(computedPriorStates ?? {}),
  };

  const setupSec = setupDurSec ?? (durationInFrames * 0.42) / fps;
  const countdownStartFrame = Math.round(setupSec * fps);
  const revealFrame = Math.round((setupSec + countdownSec) * fps);
  const isCounting = frame >= countdownStartFrame && frame < revealFrame;
  const isRevealed = frame >= revealFrame;
  const framesSinceReveal = Math.max(0, frame - revealFrame);

  // Live score counters (increment immediately on reveal!)
  let greenCount = 0;
  let redCount = 0;
  for (const ch of wheelLetters) {
    const st = ch === letter && isRevealed ? outcome : resolvedStates[ch];
    if (st === 'correct') greenCount += 1;
    if (st === 'wrong') redCount += 1;
  }

  // Countdown ring progress (1 -> 0)
  const countdownProgress =
    frame < countdownStartFrame
      ? 1
      : frame >= revealFrame
        ? 0
        : 1 - (frame - countdownStartFrame) / Math.max(1, revealFrame - countdownStartFrame);

  const countdownNum = Math.max(
    1,
    Math.min(3, Math.ceil(((revealFrame - frame) / Math.max(1, revealFrame - countdownStartFrame)) * 3))
  );

  // Reveal pop / shake animations
  const revealSpring = isRevealed
    ? spring({ frame: framesSinceReveal, fps, config: SPRINGS.punch })
    : 0;
  const wrongShakeX =
    isRevealed && outcome === 'wrong' && framesSinceReveal < 18
      ? Math.sin(framesSinceReveal * 1.9) * Math.exp(-framesSinceReveal * 0.18) * 18
      : 0;

  // Card entrance per question (snappy, no jarring blank frame)
  const cardEnter = spring({ frame, fps, config: SPRINGS.crisp });

  // Wheel geometry
  const count = wheelLetters.length;
  const radius = isShort ? (count <= 12 ? 286 : count <= 18 ? 306 : 322) : 292;
  const bubbleSize = isShort
    ? count <= 12
      ? 100
      : count <= 18
        ? 80
        : 64
    : count <= 12
      ? 92
      : count <= 18
        ? 74
        : 58;
  const wheelBox = (radius + bubbleSize * 0.72) * 2;
  const center = wheelBox / 2;
  const hubOuter = isShort ? 256 : 244;
  const hubInner = isShort ? 196 : 186;
  const ringR = hubOuter / 2 - 12;
  const ringCircumference = 2 * Math.PI * ringR;

  const isCorrect = outcome === 'correct';
  const activeColorHex = isRevealed ? (isCorrect ? '#22C55E' : '#EF4444') : '#FACC15';

  // Render helper for the circular wheel
  const renderWheel = () => (
    <div
      style={{
        position: 'relative',
        width: wheelBox,
        height: wheelBox,
        flexShrink: 0,
      }}
    >
      {/* Subtle glowing circular track connecting letters */}
      <svg
        width={wheelBox}
        height={wheelBox}
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.28)"
          strokeWidth={isShort ? 10 : 8}
          strokeDasharray="16 14"
        />
      </svg>

      {/* Letter bubbles placed clockwise from 12 o'clock */}
      {wheelLetters.map((ch, idx) => {
        const angle = -Math.PI / 2 + (idx / count) * Math.PI * 2;
        const x = center + Math.cos(angle) * radius;
        const y = center + Math.sin(angle) * radius;

        const isCurrent = ch === letter;
        const priorState = resolvedStates[ch];
        const state: 'idle' | 'active' | 'correct' | 'wrong' = isCurrent
          ? isRevealed
            ? outcome
            : 'active'
          : priorState ?? 'idle';

        let bg = 'linear-gradient(145deg, #38BDF8 0%, #1D4ED8 100%)';
        let border = '4px solid rgba(255,255,255,0.9)';
        let textColor = '#FFFFFF';
        let shadow = '0 10px 22px rgba(15, 23, 42, 0.35), inset 0 4px 10px rgba(255,255,255,0.38)';
        let scale = 1;
        let zIndex = 2;
        let shake = 0;

        if (state === 'active') {
          const pulse = 1 + 0.06 * Math.sin(frame * 0.22);
          bg = 'linear-gradient(145deg, #FEF08A 0%, #F59E0B 100%)';
          border = '5px solid #FFFFFF';
          textColor = '#1E1B4B';
          shadow =
            '0 0 36px rgba(253, 224, 71, 0.95), 0 12px 26px rgba(15,23,42,0.4), inset 0 5px 12px rgba(255,255,255,0.65)';
          scale = 1.2 * pulse;
          zIndex = 10;
        } else if (state === 'correct') {
          bg = 'linear-gradient(145deg, #4ADE80 0%, #16A34A 100%)';
          border = '4px solid #FFFFFF';
          textColor = '#FFFFFF';
          const popScale = isCurrent ? 1 + 0.24 * Math.sin(Math.min(1, revealSpring) * Math.PI) : 1;
          shadow = isCurrent
            ? '0 0 38px rgba(74, 222, 128, 0.95), 0 10px 22px rgba(15,23,42,0.35)'
            : '0 0 18px rgba(34, 197, 94, 0.55), 0 8px 18px rgba(15,23,42,0.3)';
          scale = (isCurrent ? 1.08 : 1.0) * popScale;
          zIndex = isCurrent ? 9 : 4;
        } else if (state === 'wrong') {
          bg = 'linear-gradient(145deg, #FB7185 0%, #DC2626 100%)';
          border = '4px solid #FFFFFF';
          textColor = '#FFFFFF';
          shadow = isCurrent
            ? '0 0 38px rgba(251, 113, 133, 0.95), 0 10px 22px rgba(15,23,42,0.35)'
            : '0 0 18px rgba(239, 68, 68, 0.55), 0 8px 18px rgba(15,23,42,0.3)';
          scale = isCurrent ? 1.08 : 1.0;
          shake = isCurrent ? wrongShakeX * 0.6 : 0;
          zIndex = isCurrent ? 9 : 4;
        }

        return (
          <div
            key={`${ch}-${idx}`}
            style={{
              position: 'absolute',
              left: x - bubbleSize / 2 + shake,
              top: y - bubbleSize / 2,
              width: bubbleSize,
              height: bubbleSize,
              borderRadius: '50%',
              background: bg,
              border,
              boxShadow: shadow,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transform: `scale(${scale})`,
              zIndex,
            }}
          >
            <span
              style={{
                fontFamily: FONTS.display,
                fontSize: count <= 12 ? 50 : count <= 18 ? 38 : 30,
                fontWeight: 700,
                color: textColor,
                lineHeight: 1,
                textShadow:
                  state === 'active'
                    ? 'none'
                    : '0 3px 6px rgba(15, 23, 42, 0.35)',
              }}
            >
              {ch}
            </span>
          </div>
        );
      })}

      {/* Confetti burst inside wheel when CORRECT! */}
      {isRevealed && isCorrect && framesSinceReveal < 34 && (
        <div
          style={{
            position: 'absolute',
            left: center,
            top: center,
            width: 0,
            height: 0,
            pointerEvents: 'none',
            zIndex: 12,
          }}
        >
          {Array.from({ length: 16 }).map((_, i) => {
            const ang = (i / 16) * Math.PI * 2 + 0.15;
            const dist = interpolate(framesSinceReveal, [0, 28], [60, 250 + (i % 3) * 32], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });
            const op = interpolate(framesSinceReveal, [0, 8, 30], [0, 1, 0], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });
            const cSize = i % 2 === 0 ? 18 : 13;
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: Math.cos(ang) * dist - cSize / 2,
                  top: Math.sin(ang) * dist - cSize / 2,
                  width: cSize,
                  height: cSize,
                  borderRadius: i % 3 === 0 ? 4 : '50%',
                  backgroundColor: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
                  opacity: op,
                  transform: `rotate(${framesSinceReveal * 10 + i * 25}deg)`,
                  boxShadow: `0 0 10px ${CONFETTI_COLORS[i % CONFETTI_COLORS.length]}`,
                }}
              />
            );
          })}
        </div>
      )}

      {/* Center Hub: Countdown SVG Ring + Giant Letter / Check / Cross */}
      <div
        style={{
          position: 'absolute',
          left: center - hubOuter / 2 + wrongShakeX,
          top: center - hubOuter / 2,
          width: hubOuter,
          height: hubOuter,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 6,
        }}
      >
        <svg
          width={hubOuter}
          height={hubOuter}
          style={{ position: 'absolute', inset: 0, transform: 'rotate(-90deg)' }}
        >
          <circle
            cx={hubOuter / 2}
            cy={hubOuter / 2}
            r={ringR}
            fill="rgba(30, 27, 75, 0.55)"
            stroke="rgba(255,255,255,0.22)"
            strokeWidth={14}
          />
          <circle
            cx={hubOuter / 2}
            cy={hubOuter / 2}
            r={ringR}
            fill="none"
            stroke={activeColorHex}
            strokeWidth={14}
            strokeLinecap="round"
            strokeDasharray={ringCircumference}
            strokeDashoffset={
              isRevealed ? 0 : ringCircumference * (1 - countdownProgress)
            }
          />
        </svg>

        <div
          style={{
            width: hubInner,
            height: hubInner,
            borderRadius: '50%',
            background: isRevealed
              ? isCorrect
                ? 'linear-gradient(145deg, #4ADE80 0%, #16A34A 100%)'
                : 'linear-gradient(145deg, #FB7185 0%, #DC2626 100%)'
              : 'linear-gradient(145deg, #FEF08A 0%, #F59E0B 100%)',
            border: '6px solid #FFFFFF',
            boxShadow: isRevealed
              ? isCorrect
                ? '0 0 42px rgba(34,197,94,0.85)'
                : '0 0 42px rgba(239,68,68,0.85)'
              : '0 12px 30px rgba(15,23,42,0.4)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            transform: isRevealed
              ? `scale(${0.92 + 0.14 * Math.min(1, revealSpring)})`
              : `scale(${1 + (isCounting ? 0.04 * Math.sin(frame * 0.45) : 0)})`,
          }}
        >
          {isRevealed ? (
            <span
              style={{
                fontFamily: FONTS.display,
                fontSize: isShort ? 114 : 104,
                fontWeight: 700,
                color: '#FFFFFF',
                lineHeight: 1,
                textShadow: '0 5px 12px rgba(15,23,42,0.35)',
              }}
            >
              {isCorrect ? '✓' : '✗'}
            </span>
          ) : (
            <>
              <span
                style={{
                  fontFamily: FONTS.display,
                  fontSize: isShort ? 96 : 88,
                  fontWeight: 700,
                  color: '#1E1B4B',
                  lineHeight: 0.95,
                }}
              >
                {letter}
              </span>
              {isCounting && (
                <span
                  style={{
                    fontFamily: FONTS.display,
                    fontSize: isShort ? 26 : 22,
                    fontWeight: 700,
                    color: '#92400E',
                    marginTop: 4,
                  }}
                >
                  {countdownNum}…
                </span>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );

  // Render helper for Score & Category Bar
  const renderScoreBar = () => (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 18,
        width: isShort ? 952 : '100%',
        padding: isShort ? '10px 22px' : '12px 26px',
        borderRadius: 999,
        backgroundColor: 'rgba(30, 27, 75, 0.72)',
        border: '3px solid rgba(255,255,255,0.65)',
        boxShadow: '0 10px 24px rgba(30,27,75,0.28)',
      }}
    >
      <span
        style={{
          fontFamily: FONTS.display,
          fontSize: isShort ? 26 : 24,
          fontWeight: 700,
          letterSpacing: 2,
          color: '#FDE047',
          textTransform: 'uppercase',
        }}
      >
        {category}
      </span>

      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '4px 16px',
            borderRadius: 999,
            backgroundColor: '#22C55E',
            border: '2px solid #FFFFFF',
            color: '#FFFFFF',
            fontFamily: FONTS.display,
            fontSize: isShort ? 26 : 24,
            fontWeight: 700,
          }}
        >
          <span>✓</span>
          <span>{greenCount}</span>
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '4px 16px',
            borderRadius: 999,
            backgroundColor: '#EF4444',
            border: '2px solid #FFFFFF',
            color: '#FFFFFF',
            fontFamily: FONTS.display,
            fontSize: isShort ? 26 : 24,
            fontWeight: 700,
          }}
        >
          <span>✗</span>
          <span>{redCount}</span>
        </div>
      </div>
    </div>
  );

  // Render helper for White Playful Question & Answer Card
  const renderCard = () => (
    <div
      style={{
        width: isShort ? 952 : '100%',
        backgroundColor: '#FFFFFF',
        borderRadius: 34,
        border: '4px solid #FFFFFF',
        borderBottom: `10px solid ${isRevealed ? (isCorrect ? '#16A34A' : '#DC2626') : '#CBD5E1'}`,
        boxShadow: '0 20px 44px rgba(15, 23, 42, 0.34)',
        padding: isShort ? '28px 34px 30px' : '38px 44px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        gap: isShort ? 18 : 24,
        transform: `translateY(${(1 - cardEnter) * 16}px) translateX(${wrongShakeX * 0.45}px)`,
      }}
    >
      {/* Letter Pill Badge */}
      <div
        style={{
          padding: isShort ? '8px 26px' : '10px 30px',
          borderRadius: 999,
          backgroundColor: isRevealed
            ? isCorrect
              ? '#22C55E'
              : '#EF4444'
            : '#F59E0B',
          color: '#FFFFFF',
          fontFamily: FONTS.display,
          fontSize: isShort ? 28 : 26,
          fontWeight: 700,
          letterSpacing: 2,
          textTransform: 'uppercase',
          boxShadow: '0 6px 14px rgba(15,23,42,0.16)',
        }}
      >
        {isRevealed
          ? isCorrect
            ? `LETTER ${letter} · CORRECT!`
            : `LETTER ${letter} · OOPS!`
          : `STARTS WITH “${letter}”`}
      </div>

      {/* Question Text */}
      <div
        style={{
          fontFamily: FONTS.display,
          fontSize: isShort ? 44 : 46,
          fontWeight: 600,
          lineHeight: 1.18,
          color: '#1E1B4B',
        }}
      >
        {question}
      </div>

      {/* Reveal / Thinking Bar */}
      {!isRevealed ? (
        <div
          style={{
            marginTop: 4,
            padding: isShort ? '14px 32px' : '14px 36px',
            borderRadius: 22,
            backgroundColor: '#EFF6FF',
            border: '3px dashed #38BDF8',
            fontFamily: FONTS.display,
            fontSize: isShort ? 32 : 30,
            fontWeight: 600,
            color: '#0284C7',
          }}
        >
          {isCounting ? `Answer in ${countdownNum}...` : 'Think fast!'}
        </div>
      ) : isCorrect ? (
        <div
          style={{
            width: '100%',
            padding: isShort ? '18px 28px' : '20px 32px',
            borderRadius: 24,
            background: 'linear-gradient(135deg, #22C55E 0%, #16A34A 100%)',
            color: '#FFFFFF',
            fontFamily: FONTS.display,
            fontSize: isShort ? 44 : 46,
            fontWeight: 700,
            letterSpacing: 1,
            transform: `scale(${0.86 + 0.14 * revealSpring})`,
            boxShadow: '0 10px 24px rgba(22, 163, 74, 0.35)',
          }}
        >
          ✓  {correctAnswer}
        </div>
      ) : (
        <div
          style={{
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
            transform: `scale(${0.88 + 0.12 * revealSpring})`,
          }}
        >
          <div
            style={{
              width: '100%',
              padding: isShort ? '12px 24px' : '14px 28px',
              borderRadius: 20,
              backgroundColor: '#FEE2E2',
              border: '3px solid #EF4444',
              color: '#B91C1C',
              fontFamily: FONTS.display,
              fontSize: isShort ? 34 : 36,
              fontWeight: 700,
              textDecoration: 'line-through',
              textDecorationThickness: 4,
            }}
          >
            ✗  {guessedAnswer}
          </div>
          <div
            style={{
              width: '100%',
              padding: isShort ? '14px 24px' : '16px 28px',
              borderRadius: 20,
              background: 'linear-gradient(135deg, #22C55E 0%, #15803D 100%)',
              color: '#FFFFFF',
              fontFamily: FONTS.display,
              fontSize: isShort ? 38 : 40,
              fontWeight: 700,
              boxShadow: '0 8px 20px rgba(22, 163, 74, 0.30)',
            }}
          >
            ✓  {correctAnswer}
          </div>
        </div>
      )}
    </div>
  );

  if (isShort) {
    return (
      <div
        style={{
          position: 'relative',
          width: 1080,
          height: 1920,
        }}
      >
        {/* Top Score & Category Pill */}
        <div
          style={{
            position: 'absolute',
            top: 126,
            left: 64,
            right: 64,
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          {renderScoreBar()}
        </div>

        {/* Center Circular Passaparola Letter Wheel */}
        <div
          style={{
            position: 'absolute',
            top: 562 - wheelBox / 2,
            left: 540 - wheelBox / 2,
          }}
        >
          {renderWheel()}
        </div>

        {/* Crisp Playful Question & Answer Card (clears wheel and captions with room to spare) */}
        <div
          style={{
            position: 'absolute',
            top: 948,
            left: 64,
            right: 64,
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          {renderCard()}
        </div>
      </div>
    );
  }

  // 16:9 Longform layout
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        padding: '96px 86px 120px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 64,
      }}
    >
      {renderWheel()}
      <div
        style={{
          flex: 1,
          maxWidth: 820,
          display: 'flex',
          flexDirection: 'column',
          gap: 28,
        }}
      >
        {renderScoreBar()}
        {renderCard()}
      </div>
    </div>
  );
};
