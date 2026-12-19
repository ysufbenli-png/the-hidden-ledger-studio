import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONTS, SPRINGS } from '../theme/tokens';
import type { Scene } from '../schemas/storyboard';

type QuizProps = Extract<Scene, { type: 'ironic-quiz' }> & { isShort: boolean };

export const IronicQuizCard: React.FC<QuizProps> = ({
  letter,
  prompt,
  wrongGuess,
  ironicAnswer,
  realTerm,
  durationSec,
  countdownSec = 2.2,
  setupDurSec,
  isShort,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const resolvedSetupSec = setupDurSec ?? Math.max(2.5, durationSec * 0.44);
  const setupEndFrame = Math.round(resolvedSetupSec * fps);
  const countdownEndFrame = Math.round((resolvedSetupSec + countdownSec) * fps);
  const answerRevealFrame = countdownEndFrame + Math.round(0.85 * fps);

  const badgeIn = spring({ frame, fps, config: SPRINGS.punch });
  const promptIn = spring({ frame: frame - 4, fps, config: SPRINGS.crisp });

  // Countdown bar & integer counter (3 -> 2 -> 1)
  const inCountdown = frame >= setupEndFrame && frame < countdownEndFrame;
  const countdownProgress = interpolate(
    frame,
    [setupEndFrame, countdownEndFrame],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  const secondsLeft = Math.max(
    1,
    Math.ceil(((countdownEndFrame - frame) / Math.max(1, countdownEndFrame - setupEndFrame)) * 3)
  );
  const tickPulse = inCountdown ? 1 + 0.08 * Math.pow(Math.sin((frame / fps) * Math.PI * 3), 2) : 1;

  // Wrong guess slam + animated diagonal slash
  const wrongIn = spring({ frame: frame - countdownEndFrame, fps, config: SPRINGS.punch });
  const slashProgress = interpolate(
    frame,
    [countdownEndFrame + 4, countdownEndFrame + 14],
    [0, 100],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  // Ironic corporate answer reveal
  const answerIn = spring({ frame: frame - answerRevealFrame, fps, config: SPRINGS.punch });

  const showWrong = frame >= countdownEndFrame;
  const showAnswer = frame >= answerRevealFrame;

  return (
    <div
      style={{
        width: '100%',
        maxWidth: isShort ? 920 : 1140,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        gap: isShort ? 28 : 22,
      }}
    >
      {/* Glowing Letter Ring */}
      <div
        style={{
          position: 'relative',
          width: isShort ? 176 : 148,
          height: isShort ? 176 : 148,
          borderRadius: '50%',
          background: 'radial-gradient(circle at 30% 30%, rgba(245,158,11,0.28), rgba(11,15,25,0.94))',
          border: `4px solid ${inCountdown ? COLORS.red : showAnswer ? COLORS.goldLight : COLORS.gold}`,
          boxShadow: `0 0 48px ${inCountdown ? 'rgba(239,68,68,0.45)' : 'rgba(245,158,11,0.45)'}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transform: `scale(${badgeIn * tickPulse})`,
        }}
      >
        <span
          style={{
            fontFamily: FONTS.serif,
            fontSize: isShort ? 96 : 82,
            fontWeight: 800,
            color: inCountdown ? COLORS.red : COLORS.goldLight,
            lineHeight: 1,
          }}
        >
          {letter.toUpperCase()}
        </span>
        {inCountdown && (
          <div
            style={{
              position: 'absolute',
              top: -10,
              right: -10,
              width: 50,
              height: 50,
              borderRadius: '50%',
              backgroundColor: COLORS.red,
              color: '#FFFFFF',
              fontFamily: FONTS.mono,
              fontSize: 28,
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 0 20px rgba(239,68,68,0.75)',
            }}
          >
            {secondsLeft}
          </div>
        )}
      </div>

      {/* Prompt Card */}
      <div
        style={{
          width: '100%',
          padding: isShort ? '36px 40px' : '30px 48px',
          borderRadius: 24,
          backgroundColor: 'rgba(17,24,39,0.90)',
          border: `1.5px solid ${COLORS.border}`,
          boxShadow: '0 24px 70px rgba(0,0,0,0.58)',
          transform: `translateY(${(1 - promptIn) * 24}px)`,
          opacity: promptIn,
        }}
      >
        <div
          style={{
            fontFamily: FONTS.mono,
            fontSize: isShort ? 21 : 17,
            color: COLORS.gold,
            letterSpacing: 3,
            textTransform: 'uppercase',
            marginBottom: 12,
            fontWeight: 700,
          }}
        >
          STARTS WITH “{letter.toUpperCase()}”
        </div>
        <div
          style={{
            fontFamily: FONTS.serif,
            fontSize: isShort ? 44 : 40,
            fontWeight: 700,
            lineHeight: 1.24,
            color: COLORS.text,
          }}
        >
          {prompt}
        </div>

        {/* Live Countdown Progress Bar */}
        <div
          style={{
            width: '100%',
            height: 10,
            borderRadius: 99,
            backgroundColor: 'rgba(248,250,252,0.08)',
            marginTop: 26,
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${countdownProgress * 100}%`,
              height: '100%',
              borderRadius: 99,
              background: inCountdown
                ? `linear-gradient(90deg, ${COLORS.red}, ${COLORS.gold})`
                : `linear-gradient(90deg, ${COLORS.gold}, ${COLORS.goldLight})`,
              boxShadow: inCountdown ? `0 0 18px ${COLORS.red}` : undefined,
            }}
          />
        </div>
      </div>

      {/* Wrong Guess with Crimson Slash */}
      {showWrong && (
        <div
          style={{
            position: 'relative',
            padding: isShort ? '20px 38px' : '16px 34px',
            borderRadius: 18,
            backgroundColor: 'rgba(239,68,68,0.12)',
            border: `2px solid rgba(239,68,68,0.55)`,
            transform: `scale(${wrongIn})`,
            opacity: wrongIn,
            overflow: 'hidden',
          }}
        >
          <span
            style={{
              fontFamily: FONTS.sans,
              fontSize: isShort ? 42 : 36,
              fontWeight: 700,
              color: showAnswer ? 'rgba(248,250,252,0.48)' : COLORS.text,
            }}
          >
            ✕ {wrongGuess}
          </span>
          {/* Animated red strike line */}
          <div
            style={{
              position: 'absolute',
              left: '8%',
              top: '50%',
              width: `${slashProgress * 0.84}%`,
              height: 6,
              borderRadius: 4,
              backgroundColor: COLORS.red,
              transform: 'translateY(-50%) rotate(-3deg)',
              boxShadow: `0 0 16px ${COLORS.red}`,
            }}
          />
        </div>
      )}

      {/* Ironic Corporate Answer Reveal */}
      {showAnswer && (
        <div
          style={{
            width: '100%',
            padding: isShort ? '32px 38px' : '26px 42px',
            borderRadius: 24,
            background: 'linear-gradient(155deg, rgba(245,158,11,0.20) 0%, rgba(15,23,42,0.95) 100%)',
            border: `2.5px solid ${COLORS.gold}`,
            boxShadow: '0 0 60px rgba(245,158,11,0.34)',
            transform: `scale(${answerIn}) translateY(${(1 - answerIn) * 20}px)`,
            opacity: answerIn,
          }}
        >
          <div
            style={{
              fontFamily: FONTS.mono,
              fontSize: isShort ? 21 : 18,
              color: COLORS.goldLight,
              letterSpacing: 3,
              fontWeight: 700,
              marginBottom: 10,
            }}
          >
            ✓ NO — CORPORATE TRANSLATION:
          </div>
          <div
            style={{
              fontFamily: FONTS.serif,
              fontSize: isShort ? 56 : 48,
              fontWeight: 800,
              color: COLORS.goldLight,
              lineHeight: 1.12,
              textShadow: '0 0 28px rgba(245,158,11,0.45)',
            }}
          >
            “{ironicAnswer}”
          </div>
          {realTerm && (
            <div
              style={{
                marginTop: 12,
                fontFamily: FONTS.mono,
                fontSize: isShort ? 22 : 18,
                color: COLORS.textMuted,
              }}
            >
              Real term: {realTerm}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
