import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { FONTS, SPRINGS } from '../theme/tokens';
import type { Scene } from '../schemas/storyboard';

type ButtonProps = Extract<Scene, { type: 'press-one-button' }> & { isShort: boolean };

export const PressOneButtonCard: React.FC<ButtonProps> = ({
  roundLabel,
  redText,
  blueText,
  redPct,
  bluePct,
  narrationSetup,
  countdownSec = 2.0,
  setupDurSec,
  isShort,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const hasCountdown = Boolean(narrationSetup);
  const setupSec = setupDurSec ?? (durationInFrames * 0.44) / fps;
  const countdownStartFrame = Math.round(setupSec * fps);
  const revealFrame = hasCountdown ? Math.round((setupSec + countdownSec) * fps) : 18;
  const isCounting = hasCountdown && frame >= countdownStartFrame && frame < revealFrame;
  const isRevealed = frame >= revealFrame;
  const framesSinceReveal = Math.max(0, frame - revealFrame);
  const revealSpring = isRevealed
    ? spring({ frame: framesSinceReveal, fps, config: SPRINGS.punch })
    : 0;
  const barAnim = isRevealed
    ? interpolate(framesSinceReveal, [0, 22], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  const countdownNum = Math.max(
    1,
    Math.min(3, Math.ceil(((revealFrame - frame) / Math.max(1, revealFrame - countdownStartFrame)) * 3))
  );
  const orPulse = isCounting ? 1 + 0.14 * Math.sin(frame * 0.45) : 1;

  const renderPanel = (
    color: 'red' | 'blue',
    text: string,
    pct: number,
    isWinner: boolean
  ) => {
    const isRed = color === 'red';
    return (
      <div
        style={{
          flex: 1,
          width: '100%',
          borderRadius: 42,
          border: isRevealed && isWinner ? '8px solid #FDE047' : '6px solid #FFFFFF',
          background: isRed
            ? 'linear-gradient(155deg, #FB7185 0%, #E11D48 52%, #9F1239 100%)'
            : 'linear-gradient(155deg, #38BDF8 0%, #2563EB 52%, #1E3A8A 100%)',
          boxShadow: isRed
            ? '0 18px 40px rgba(159,18,57,0.42), inset 0 8px 24px rgba(255,255,255,0.28)'
            : '0 18px 40px rgba(30,58,138,0.42), inset 0 8px 24px rgba(255,255,255,0.28)',
          padding: isShort ? '42px 54px' : '44px 48px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          gap: 24,
        }}
      >
        <div
          style={{
            padding: '10px 30px',
            borderRadius: 999,
            backgroundColor: 'rgba(15,23,42,0.28)',
            border: '2px solid rgba(255,255,255,0.65)',
            fontFamily: FONTS.display,
            fontSize: 28,
            fontWeight: 700,
            letterSpacing: 2.5,
            color: '#FFFFFF',
          }}
        >
          {isRed ? 'RED BUTTON' : 'BLUE BUTTON'}
        </div>

        <div
          style={{
            fontFamily: FONTS.display,
            fontSize: isShort ? 66 : 56,
            fontWeight: 700,
            lineHeight: 1.08,
            whiteSpace: 'pre-line',
            color: '#FFFFFF',
            textShadow: '0 6px 14px rgba(15,23,42,0.34)',
          }}
        >
          {text}
        </div>

        {isRevealed && (
          <div
            style={{
              width: '86%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 12,
              transform: `scale(${0.86 + 0.14 * revealSpring})`,
            }}
          >
            <div
              style={{
                fontFamily: FONTS.display,
                fontSize: isShort ? 92 : 76,
                fontWeight: 700,
                color: '#FDE047',
                lineHeight: 1,
                textShadow: '0 6px 0 rgba(15,23,42,0.36)',
              }}
            >
              {Math.round(pct * barAnim)}%
            </div>
            <div
              style={{
                width: '100%',
                height: 30,
                borderRadius: 999,
                backgroundColor: 'rgba(15,23,42,0.36)',
                border: '3px solid rgba(255,255,255,0.75)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${pct * barAnim}%`,
                  height: '100%',
                  borderRadius: 999,
                  background: isWinner
                    ? 'linear-gradient(90deg, #FEF08A, #F59E0B)'
                    : 'rgba(255,255,255,0.82)',
                }}
              />
            </div>
          </div>
        )}
      </div>
    );
  };

  if (isShort) {
    return (
      <div
        style={{
          position: 'relative',
          width: 1080,
          height: 1920,
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: 52,
            left: 56,
            right: 56,
            height: 1450,
            display: 'flex',
            flexDirection: 'column',
            gap: 36,
          }}
        >
          {renderPanel('red', redText, redPct, redPct >= bluePct)}
          {renderPanel('blue', blueText, bluePct, bluePct > redPct)}
        </div>

        {/* Optional floating round pill softly anchored top */}
        {roundLabel && (
          <div
            style={{
              position: 'absolute',
              top: 26,
              left: 0,
              right: 0,
              display: 'flex',
              justifyContent: 'center',
              zIndex: 12,
            }}
          >
            <div
              style={{
                padding: '6px 26px',
                borderRadius: 999,
                backgroundColor: '#1E1B4B',
                border: '3px solid #FDE047',
                fontFamily: FONTS.display,
                fontSize: 26,
                fontWeight: 700,
                letterSpacing: 2,
                color: '#FDE047',
              }}
            >
              {roundLabel}
            </div>
          </div>
        )}

        {/* Center OR / Countdown Badge */}
        <div
          style={{
            position: 'absolute',
            top: 777 - 86,
            left: 540 - 86,
            width: 172,
            height: 172,
            borderRadius: '50%',
            background: isCounting
              ? 'linear-gradient(145deg, #FEF08A 0%, #F59E0B 100%)'
              : '#FDE047',
            border: '10px solid #FFFFFF',
            boxShadow: '0 0 42px rgba(253,224,71,0.75), 0 18px 34px rgba(15,23,42,0.42)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transform: `scale(${orPulse})`,
            zIndex: 15,
          }}
        >
          <span
            style={{
              fontFamily: FONTS.display,
              fontSize: isCounting ? 92 : 66,
              fontWeight: 700,
              color: '#1E1B4B',
              lineHeight: 1,
            }}
          >
            {isCounting ? countdownNum : 'OR'}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        padding: '72px 84px',
        display: 'flex',
        flexDirection: 'row',
        gap: 36,
      }}
    >
      {renderPanel('red', redText, redPct, redPct >= bluePct)}
      {renderPanel('blue', blueText, bluePct, bluePct > redPct)}
    </div>
  );
};
