import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { FONTS, SPRINGS } from '../theme/tokens';
import type { Scene } from '../schemas/storyboard';

type CardFlipProps = Extract<Scene, { type: 'editorial-card-flip' }> & {
  isShort: boolean;
  visualTheme?: 'dark' | 'warm-editorial';
};

const ACCENT_BG: Record<'red' | 'gold' | 'slate' | 'green', string> = {
  red: '#991B1B',
  gold: '#B45309',
  slate: '#1E293B',
  green: '#065F46',
};

export const EditorialCardFlip: React.FC<CardFlipProps> = ({
  title,
  cards,
  isShort,
  visualTheme = 'dark',
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const isWarm = visualTheme === 'warm-editorial';

  const titleSpring = spring({ frame, fps, config: SPRINGS.crisp });
  const totalFlipSpan = Math.max(45, durationInFrames - 50);
  const perCardDelay = Math.round(totalFlipSpan / (cards.length + 1));

  return (
    <div
      style={{
        width: '100%',
        maxWidth: isShort ? 920 : 1480,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: isShort ? 34 : 46,
      }}
    >
      <div
        style={{
          fontFamily: FONTS.serif,
          fontSize: isShort ? 52 : 58,
          fontWeight: 800,
          color: isWarm ? '#1E293B' : '#F8FAFC',
          textAlign: 'center',
          opacity: titleSpring,
          transform: `translateY(${(1 - titleSpring) * 18}px)`,
        }}
      >
        {title}
      </div>

      <div
        style={{
          width: '100%',
          display: 'grid',
          gridTemplateColumns: isShort ? '1fr' : `repeat(${cards.length}, 1fr)`,
          gap: isShort ? 26 : 36,
          alignItems: 'stretch',
        }}
      >
        {cards.map((card, idx) => {
          const slideIn = spring({
            frame: frame - idx * 6,
            fps,
            config: SPRINGS.crisp,
          });
          const flipStart = 20 + idx * perCardDelay;
          const rot = interpolate(frame, [flipStart, flipStart + 20], [0, 180], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          const backBg = ACCENT_BG[card.accent ?? 'red'];
          const cardHeight = isShort ? 300 : 440;

          return (
            <div
              key={`${card.label}-${idx}`}
              style={{
                height: cardHeight,
                perspective: 1100,
                opacity: slideIn,
                transform: `translateY(${(1 - slideIn) * 32}px)`,
              }}
            >
              <div
                style={{
                  position: 'relative',
                  width: '100%',
                  height: '100%',
                  transformStyle: 'preserve-3d',
                  transform: `rotateY(${rot}deg)`,
                }}
              >
                {/* Front Face: Polite Corporate Phrase */}
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    backfaceVisibility: 'hidden',
                    borderRadius: 24,
                    backgroundColor: isWarm ? '#FFFFFF' : '#111827',
                    border: isWarm ? '2px solid #D6CCC0' : '2px solid rgba(248,250,252,0.18)',
                    boxShadow: isWarm
                      ? '0 18px 42px rgba(30,41,59,0.12)'
                      : '0 22px 54px rgba(0,0,0,0.48)',
                    padding: isShort ? '32px 36px' : '42px 38px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
                >
                  <div
                    style={{
                      fontFamily: FONTS.mono,
                      fontSize: isShort ? 22 : 19,
                      fontWeight: 700,
                      letterSpacing: 3,
                      color: isWarm ? '#64748B' : '#94A3B8',
                      textTransform: 'uppercase',
                    }}
                  >
                    {card.label}
                  </div>
                  <div
                    style={{
                      fontFamily: FONTS.serif,
                      fontSize: isShort ? 42 : 40,
                      fontWeight: 700,
                      lineHeight: 1.22,
                      color: isWarm ? '#1E293B' : '#F8FAFC',
                    }}
                  >
                    {card.frontText}
                  </div>
                  <div
                    style={{
                      fontFamily: FONTS.sans,
                      fontSize: isShort ? 22 : 18,
                      fontWeight: 600,
                      color: isWarm ? '#B45309' : '#FCD34D',
                    }}
                  >
                    Gerçek anlamı →
                  </div>
                </div>

                {/* Back Face: Sharp Ironic Corporate Translation */}
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    backfaceVisibility: 'hidden',
                    transform: 'rotateY(180deg)',
                    borderRadius: 24,
                    backgroundColor: backBg,
                    border: '2px solid rgba(255,255,255,0.22)',
                    boxShadow: '0 24px 56px rgba(15,23,42,0.34)',
                    padding: isShort ? '32px 36px' : '42px 38px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
                >
                  <div
                    style={{
                      fontFamily: FONTS.mono,
                      fontSize: isShort ? 22 : 19,
                      fontWeight: 700,
                      letterSpacing: 3,
                      color: 'rgba(255,255,255,0.78)',
                      textTransform: 'uppercase',
                    }}
                  >
                    KURUMSAL ÇEVİRİ
                  </div>
                  <div
                    style={{
                      fontFamily: FONTS.sans,
                      fontSize: isShort ? 48 : 44,
                      fontWeight: 800,
                      lineHeight: 1.12,
                      color: '#FFFFFF',
                    }}
                  >
                    {card.backText}
                  </div>
                  {card.note ? (
                    <div
                      style={{
                        fontFamily: FONTS.sans,
                        fontSize: isShort ? 26 : 22,
                        fontWeight: 500,
                        color: 'rgba(255,255,255,0.9)',
                        borderTop: '1px solid rgba(255,255,255,0.28)',
                        paddingTop: 14,
                      }}
                    >
                      {card.note}
                    </div>
                  ) : (
                    <div />
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
