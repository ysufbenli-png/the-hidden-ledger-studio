import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { FONTS, SPRINGS } from '../theme/tokens';
import type { Scene } from '../schemas/storyboard';

type DealProps = Extract<Scene, { type: 'deal-or-trap' }> & { isShort: boolean };

const CONFETTI_COLORS = ['#FDE047', '#4ADE80', '#FB7185', '#38BDF8', '#FFFFFF', '#F472B6'];

export const DealOrTrapCard: React.FC<DealProps> = ({
  stage,
  playerBox,
  boxes,
  ladder,
  offerAmount = '$85,000',
  headline,
  subline,
  narrationSetup,
  countdownSec = 2.0,
  setupDurSec,
  isShort,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const hasCountdown = Boolean(narrationSetup);
  const setupSec = setupDurSec ?? (durationInFrames * 0.42) / fps;
  const countdownStartFrame = Math.round(setupSec * fps);
  const revealFrame = hasCountdown ? Math.round((setupSec + countdownSec) * fps) : 12;
  const isRevealed = frame >= revealFrame;
  const isCounting = hasCountdown && frame >= countdownStartFrame && frame < revealFrame;
  const framesSinceReveal = Math.max(0, frame - revealFrame);
  const revealSpring = isRevealed
    ? spring({ frame: framesSinceReveal, fps, config: SPRINGS.punch })
    : 0;
  const enterSpring = spring({ frame, fps, config: SPRINGS.crisp });

  const countdownNum = Math.max(
    1,
    Math.min(3, Math.ceil(((revealFrame - frame) / Math.max(1, revealFrame - countdownStartFrame)) * 3))
  );

  const isBanker = stage === 'banker-offer';
  const isFinal = stage === 'final-reveal';
  const phoneSwing = isBanker ? Math.sin(frame * 0.55) * 14 : 0;
  const offerPulse = isBanker ? 1 + 0.035 * Math.sin(frame * 0.28) : 1;

  const renderLadder = () => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: isShort ? 14 : 12,
        width: isShort ? 952 : '100%',
      }}
    >
      {ladder.map((item, idx) => {
        const isElim = item.eliminated;
        return (
          <div
            key={`${item.value}-${idx}`}
            style={{
              padding: isShort ? '16px 12px' : '14px 12px',
              borderRadius: 20,
              textAlign: 'center',
              fontFamily: FONTS.display,
              fontSize: isShort ? 36 : 30,
              fontWeight: 700,
              border: item.isTop
                ? '4px solid #FFFFFF'
                : '3px solid rgba(255,255,255,0.5)',
              background: isElim
                ? 'rgba(15, 23, 42, 0.45)'
                : item.isTop
                  ? 'linear-gradient(135deg, #FEF08A 0%, #F59E0B 100%)'
                  : 'linear-gradient(135deg, #1E1B4B 0%, #312E81 100%)',
              color: isElim
                ? 'rgba(255,255,255,0.34)'
                : item.isTop
                  ? '#1E1B4B'
                  : '#FDE047',
              textDecoration: isElim ? 'line-through' : 'none',
              textDecorationThickness: 4,
              boxShadow:
                item.isTop && !isElim
                  ? '0 0 28px rgba(253, 224, 71, 0.72)'
                  : '0 8px 18px rgba(15,23,42,0.28)',
            }}
          >
            {item.value}
          </div>
        );
      })}
    </div>
  );

  const renderBoxes = () => (
    <div
      style={{
        position: 'relative',
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: isShort ? 26 : 22,
        width: isShort ? 952 : '100%',
      }}
    >
      {boxes.map((box) => {
        const isMine = box.num === playerBox;
        const showOpen = box.opened && (!box.isNewOpen || isRevealed);
        const isPopTarget = Boolean(box.isNewOpen && isRevealed);
        const popScale = isPopTarget ? 1 + 0.14 * Math.sin(Math.min(1, revealSpring) * Math.PI) : 1;
        const isGrandWin = showOpen && isMine && isFinal;

        return (
          <div
            key={box.num}
            style={{
              height: isShort ? 248 : 210,
              borderRadius: 30,
              border: isMine
                ? '6px solid #FDE047'
                : '4px solid rgba(255,255,255,0.9)',
              background: isGrandWin
                ? 'linear-gradient(145deg, #4ADE80 0%, #16A34A 100%)'
                : showOpen
                  ? 'rgba(15, 23, 42, 0.62)'
                  : isMine
                    ? 'linear-gradient(145deg, #FEF08A 0%, #F59E0B 100%)'
                    : 'linear-gradient(145deg, #E2E8F0 0%, #94A3B8 100%)',
              boxShadow: isGrandWin
                ? '0 0 48px rgba(74, 222, 128, 0.95), 0 16px 32px rgba(15,23,42,0.4)'
                : isMine && !showOpen
                  ? '0 0 38px rgba(253, 224, 71, 0.72), 0 16px 32px rgba(15,23,42,0.35)'
                  : '0 14px 28px rgba(15,23,42,0.30)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              transform: `scale(${popScale})`,
            }}
          >
            {/* Briefcase handle silhouette */}
            {!showOpen && (
              <div
                style={{
                  width: 78,
                  height: 16,
                  borderRadius: '12px 12px 0 0',
                  border: `5px solid ${isMine ? '#92400E' : '#475569'}`,
                  borderBottom: 'none',
                  marginBottom: 4,
                }}
              />
            )}
            <span
              style={{
                fontFamily: FONTS.display,
                fontSize: showOpen ? (box.value.length > 7 ? 38 : 54) : 78,
                fontWeight: 700,
                color: showOpen ? '#FFFFFF' : isMine ? '#1E1B4B' : '#0F172A',
                lineHeight: 1.05,
                textAlign: 'center',
                padding: '0 8px',
              }}
            >
              {showOpen ? box.value : `#${box.num}`}
            </span>
            {isMine && !showOpen && (
              <span
                style={{
                  fontFamily: FONTS.display,
                  fontSize: 22,
                  fontWeight: 700,
                  letterSpacing: 1.5,
                  color: '#FFFFFF',
                  backgroundColor: '#1E1B4B',
                  padding: '4px 14px',
                  borderRadius: 999,
                  marginTop: 4,
                }}
              >
                YOUR BOX
              </span>
            )}
          </div>
        );
      })}

      {/* Confetti burst on grand prize reveal */}
      {isFinal && isRevealed && framesSinceReveal < 40 && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: 0,
            height: 0,
            pointerEvents: 'none',
            zIndex: 20,
          }}
        >
          {Array.from({ length: 18 }).map((_, i) => {
            const ang = (i / 18) * Math.PI * 2;
            const dist = interpolate(framesSinceReveal, [0, 34], [60, 380 + (i % 3) * 44], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });
            const op = interpolate(framesSinceReveal, [0, 8, 36], [0, 1, 0], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: Math.cos(ang) * dist - 11,
                  top: Math.sin(ang) * dist - 11,
                  width: 22,
                  height: 22,
                  borderRadius: i % 3 === 0 ? 6 : '50%',
                  backgroundColor: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
                  opacity: op,
                  transform: `rotate(${framesSinceReveal * 12 + i * 22}deg)`,
                }}
              />
            );
          })}
        </div>
      )}
    </div>
  );

  const renderBottomCard = () => {
    if (isBanker) {
      return (
        <div
          style={{
            width: isShort ? 952 : '100%',
            background: 'linear-gradient(145deg, #EF4444 0%, #B91C1C 100%)',
            borderRadius: 36,
            border: '5px solid #FFFFFF',
            borderBottom: '12px solid #7F1D1D',
            boxShadow: '0 0 54px rgba(239, 68, 68, 0.72), 0 22px 44px rgba(15,23,42,0.45)',
            padding: isShort ? '34px 36px' : '38px 42px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            gap: 14,
            transform: `scale(${offerPulse})`,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              padding: '8px 26px',
              borderRadius: 999,
              backgroundColor: 'rgba(15,23,42,0.34)',
              border: '2px solid rgba(255,255,255,0.6)',
              color: '#FFFFFF',
              fontFamily: FONTS.display,
              fontSize: 28,
              fontWeight: 700,
              letterSpacing: 2,
            }}
          >
            <span
              style={{
                display: 'inline-block',
                transform: `rotate(${phoneSwing}deg)`,
                fontSize: 32,
              }}
            >
              ☎
            </span>
            <span>BANKER CALLING</span>
          </div>

          <div
            style={{
              fontFamily: FONTS.display,
              fontSize: isShort ? 106 : 96,
              fontWeight: 700,
              color: '#FDE047',
              lineHeight: 1.0,
              textShadow: '0 6px 0 rgba(15,23,42,0.45)',
            }}
          >
            {offerAmount}
          </div>

          <div
            style={{
              fontFamily: FONTS.display,
              fontSize: isShort ? 38 : 34,
              fontWeight: 700,
              color: '#FFFFFF',
            }}
          >
            {isCounting ? `DEAL OR NO DEAL? (${countdownNum}...)` : headline}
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
          borderBottom: `10px solid ${isFinal && isRevealed ? '#16A34A' : '#CBD5E1'}`,
          boxShadow: '0 22px 44px rgba(15,23,42,0.34)',
          padding: isShort ? '32px 36px' : '38px 44px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          gap: 16,
          transform: `translateY(${(1 - enterSpring) * 16}px)`,
        }}
      >
        <div
          style={{
            padding: '8px 28px',
            borderRadius: 999,
            backgroundColor: isFinal && isRevealed ? '#22C55E' : '#F59E0B',
            color: '#FFFFFF',
            fontFamily: FONTS.display,
            fontSize: 28,
            fontWeight: 700,
            letterSpacing: 2,
            textTransform: 'uppercase',
          }}
        >
          {isFinal && isRevealed ? 'JACKPOT REVEALED!' : `YOUR BOX: #${playerBox}`}
        </div>
        <div
          style={{
            fontFamily: FONTS.display,
            fontSize: isShort ? 50 : 48,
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
              fontSize: isShort ? 32 : 30,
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
        <div
          style={{
            position: 'absolute',
            top: 72,
            left: 64,
            right: 64,
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          {renderLadder()}
        </div>
        <div
          style={{
            position: 'absolute',
            top: 296,
            left: 64,
            right: 64,
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          {renderBoxes()}
        </div>
        <div
          style={{
            position: 'absolute',
            top: 936,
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
        gap: 32,
      }}
    >
      {renderLadder()}
      {renderBoxes()}
      {renderBottomCard()}
    </div>
  );
};
