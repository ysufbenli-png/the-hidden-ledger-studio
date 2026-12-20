import React from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { FONTS, SPRINGS } from '../theme/tokens';
import type { Scene } from '../schemas/storyboard';

type SplitProps = Extract<Scene, { type: 'split-or-steal' }> & { isShort: boolean };

export const SplitOrStealCard: React.FC<SplitProps> = ({
  potAmount,
  stage,
  playerALabel,
  playerBLabel,
  choiceA,
  choiceB,
  payoutA = '$0',
  payoutB = '$100,000',
  headline,
  subline,
  narrationSetup,
  countdownSec = 1.8,
  setupDurSec,
  isShort,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const hasCountdown = Boolean(narrationSetup);
  const setupSec = setupDurSec ?? (durationInFrames * 0.44) / fps;
  const countdownStartFrame = Math.round(setupSec * fps);
  const revealFrame = hasCountdown ? Math.round((setupSec + countdownSec) * fps) : 10;
  const isCounting = hasCountdown && frame >= countdownStartFrame && frame < revealFrame;
  const isRevealed = frame >= revealFrame;
  const framesSinceReveal = Math.max(0, frame - revealFrame);
  const revealSpring = isRevealed
    ? spring({ frame: framesSinceReveal, fps, config: SPRINGS.punch })
    : 0;

  const countdownNum = Math.max(
    1,
    Math.min(3, Math.ceil(((revealFrame - frame) / Math.max(1, revealFrame - countdownStartFrame)) * 3))
  );

  const showA = stage === 'reveal-b' || (stage === 'reveal-a' && isRevealed);
  const showB = stage === 'reveal-b' && isRevealed;
  const isBetrayal = showB && choiceA !== choiceB;

  const shakeB =
    showB && choiceB === 'STEAL' && framesSinceReveal < 22
      ? Math.sin(framesSinceReveal * 1.9) * Math.exp(-framesSinceReveal * 0.16) * 20
      : 0;

  const renderOrb = (
    label: string,
    choice: 'SPLIT' | 'STEAL',
    open: boolean,
    justOpened: boolean,
    shakeX: number
  ) => {
    const isSteal = choice === 'STEAL';
    const orbScale = justOpened ? 1 + 0.16 * Math.sin(Math.min(1, revealSpring) * Math.PI) : 1;
    const pulse = !open ? 1 + 0.03 * Math.sin(frame * 0.18) : 1;
    const diameter = isShort ? 404 : 360;

    return (
      <div
        style={{
          width: diameter,
          height: diameter,
          borderRadius: '50%',
          background: !open
            ? 'radial-gradient(circle at 32% 28%, #FEF08A 0%, #F59E0B 56%, #B45309 100%)'
            : isSteal
              ? 'linear-gradient(145deg, #FB7185 0%, #DC2626 100%)'
              : 'linear-gradient(145deg, #4ADE80 0%, #16A34A 100%)',
          border: '8px solid #FFFFFF',
          boxShadow: !open
            ? '0 0 42px rgba(253, 224, 71, 0.55), 0 22px 40px rgba(15,23,42,0.42)'
            : isSteal
              ? '0 0 54px rgba(239, 68, 68, 0.90), 0 22px 40px rgba(15,23,42,0.45)'
              : '0 0 54px rgba(34, 197, 94, 0.90), 0 22px 40px rgba(15,23,42,0.45)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 10,
          transform: `translateX(${shakeX}px) scale(${orbScale * pulse})`,
        }}
      >
        <span
          style={{
            fontFamily: FONTS.display,
            fontSize: 28,
            fontWeight: 700,
            letterSpacing: 2,
            color: !open ? '#78350F' : 'rgba(255,255,255,0.92)',
          }}
        >
          {label}
        </span>
        <span
          style={{
            fontFamily: FONTS.display,
            fontSize: open ? 74 : 118,
            fontWeight: 700,
            color: !open ? '#1E1B4B' : '#FFFFFF',
            lineHeight: 1,
            textShadow: open ? '0 5px 14px rgba(15,23,42,0.35)' : 'none',
          }}
        >
          {open ? (isSteal ? 'STEAL!' : 'SPLIT') : '?'}
        </span>
      </div>
    );
  };

  const renderBottomCard = () => {
    if (showB) {
      return (
        <div
          style={{
            width: isShort ? 952 : '100%',
            backgroundColor: 'rgba(15, 23, 42, 0.86)',
            borderRadius: 34,
            border: '5px solid #FDE047',
            boxShadow: '0 22px 48px rgba(15,23,42,0.52)',
            padding: isShort ? '32px 32px' : '36px 42px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 22,
            transform: `scale(${0.92 + 0.08 * revealSpring})`,
          }}
        >
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 22,
              width: '100%',
            }}
          >
            <div
              style={{
                borderRadius: 24,
                padding: '22px 16px',
                textAlign: 'center',
                backgroundColor: choiceA === 'SPLIT' && choiceB === 'STEAL' ? 'rgba(239,68,68,0.28)' : 'rgba(34,197,94,0.28)',
                border: `3px solid ${choiceA === 'SPLIT' && choiceB === 'STEAL' ? '#FB7185' : '#4ADE80'}`,
              }}
            >
              <div style={{ fontFamily: FONTS.display, fontSize: 26, fontWeight: 700, color: '#FFFFFF', opacity: 0.9 }}>
                {playerALabel}
              </div>
              <div style={{ fontFamily: FONTS.display, fontSize: 58, fontWeight: 700, color: '#FFFFFF', marginTop: 6 }}>
                {payoutA}
              </div>
            </div>
            <div
              style={{
                borderRadius: 24,
                padding: '22px 16px',
                textAlign: 'center',
                backgroundColor: choiceB === 'STEAL' ? 'rgba(34,197,94,0.28)' : 'rgba(239,68,68,0.28)',
                border: `3px solid ${choiceB === 'STEAL' ? '#4ADE80' : '#FB7185'}`,
              }}
            >
              <div style={{ fontFamily: FONTS.display, fontSize: 26, fontWeight: 700, color: '#FFFFFF', opacity: 0.9 }}>
                {playerBLabel}
              </div>
              <div style={{ fontFamily: FONTS.display, fontSize: 58, fontWeight: 700, color: '#FFFFFF', marginTop: 6 }}>
                {payoutB}
              </div>
            </div>
          </div>

          <div
            style={{
              fontFamily: FONTS.display,
              fontSize: isShort ? 36 : 32,
              fontWeight: 700,
              color: '#FDE047',
              textAlign: 'center',
            }}
          >
            {headline}
          </div>
        </div>
      );
    }

    return (
      <div
        style={{
          width: isShort ? 952 : '100%',
          backgroundColor: '#FFFFFF',
          borderRadius: 34,
          border: '4px solid #FFFFFF',
          borderBottom: '10px solid #CBD5E1',
          boxShadow: '0 22px 44px rgba(15,23,42,0.34)',
          padding: isShort ? '34px 36px' : '40px 44px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          gap: 16,
        }}
      >
        <div
          style={{
            padding: '8px 28px',
            borderRadius: 999,
            backgroundColor: showA ? '#22C55E' : '#F59E0B',
            color: '#FFFFFF',
            fontFamily: FONTS.display,
            fontSize: 28,
            fontWeight: 700,
            letterSpacing: 2,
          }}
        >
          {showA ? `${playerALabel} CHOSE ${choiceA}!` : 'SPLIT OR STEAL?'}
        </div>
        <div
          style={{
            fontFamily: FONTS.display,
            fontSize: isShort ? 50 : 46,
            fontWeight: 700,
            lineHeight: 1.15,
            color: '#1E1B4B',
          }}
        >
          {headline}
        </div>
        {subline && (
          <div
            style={{
              fontFamily: FONTS.display,
              fontSize: isShort ? 32 : 28,
              fontWeight: 600,
              color: '#475569',
            }}
          >
            {subline}
          </div>
        )}
      </div>
    );
  };

  if (isShort) {
    return (
      <div style={{ position: 'relative', width: 1080, height: 1920 }}>
        {/* Top Pot Pill */}
        <div
          style={{
            position: 'absolute',
            top: 96,
            left: 64,
            right: 64,
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              padding: '16px 46px',
              borderRadius: 999,
              background: isBetrayal
                ? 'linear-gradient(135deg, #EF4444 0%, #B91C1C 100%)'
                : 'linear-gradient(135deg, #FEF08A 0%, #F59E0B 100%)',
              border: '5px solid #FFFFFF',
              boxShadow: isBetrayal
                ? '0 0 42px rgba(239,68,68,0.85)'
                : '0 0 38px rgba(253,224,71,0.72)',
              fontFamily: FONTS.display,
              fontSize: 54,
              fontWeight: 700,
              color: isBetrayal ? '#FFFFFF' : '#1E1B4B',
              letterSpacing: 2,
            }}
          >
            {isBetrayal ? 'BETRAYAL!' : potAmount}
          </div>
        </div>

        {/* Two Giant Golden Orbs */}
        <div
          style={{
            position: 'absolute',
            top: 300,
            left: 64,
            right: 64,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          {renderOrb(playerALabel, choiceA, showA, stage === 'reveal-a' && isRevealed, 0)}
          {renderOrb(playerBLabel, choiceB, showB, stage === 'reveal-b' && isRevealed, shakeB)}
        </div>

        {/* Center Countdown / VS Badge */}
        <div
          style={{
            position: 'absolute',
            top: 760,
            left: 64,
            right: 64,
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              padding: '14px 40px',
              borderRadius: 999,
              backgroundColor: isCounting ? '#EF4444' : 'rgba(15,23,42,0.58)',
              border: '4px solid #FFFFFF',
              fontFamily: FONTS.display,
              fontSize: 40,
              fontWeight: 700,
              color: '#FDE047',
            }}
          >
            {isCounting ? `REVEAL IN ${countdownNum}...` : showB ? 'GAME OVER!' : 'LOCKED IN'}
          </div>
        </div>

        {/* Bottom Drama / Payout Card */}
        <div
          style={{
            position: 'absolute',
            top: 916,
            left: 64,
            right: 64,
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          {renderBottomCard()}
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        padding: '80px 96px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 36,
      }}
    >
      <div style={{ display: 'flex', gap: 60 }}>
        {renderOrb(playerALabel, choiceA, showA, stage === 'reveal-a' && isRevealed, 0)}
        {renderOrb(playerBLabel, choiceB, showB, stage === 'reveal-b' && isRevealed, shakeB)}
      </div>
      {renderBottomCard()}
    </div>
  );
};
