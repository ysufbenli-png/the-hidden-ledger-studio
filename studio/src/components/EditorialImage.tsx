import React from 'react';
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONTS, SPRINGS } from '../theme/tokens';
import type { Scene } from '../schemas/storyboard';

type EditorialProps = Extract<Scene, { type: 'editorial-image' }> & { isShort: boolean };

export const EditorialImage: React.FC<EditorialProps> = ({
  imageFile,
  kicker,
  headline,
  subheadline,
  zoomDirection = 'in',
  isShort,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const scale =
    zoomDirection === 'out'
      ? interpolate(frame, [0, Math.max(1, durationInFrames)], [1.08, 1.0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : interpolate(frame, [0, Math.max(1, durationInFrames)], [1.0, 1.08], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
  const panX = interpolate(
    frame,
    [0, Math.max(1, durationInFrames)],
    zoomDirection === 'out' ? [12, -12] : [-12, 12],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const badgeSpring = spring({ frame, fps, config: SPRINGS.punch });
  const textSpring = spring({ frame: frame - 4, fps, config: SPRINGS.crisp });

  return (
    <AbsoluteFill style={{ overflow: 'hidden', backgroundColor: COLORS.bgDeep }}>
      {/* Full-bleed editorial illustration with slow Ken Burns motion */}
      <Img
        src={staticFile(imageFile)}
        style={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          transform: `scale(${scale}) translateX(${panX}px)`,
        }}
      />

      {/* Cinematic top & bottom scrim so headline & captions pop clearly */}
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(180deg, rgba(5,8,16,0.58) 0%, rgba(5,8,16,0.12) 32%, rgba(5,8,16,0.34) 60%, rgba(5,8,16,0.88) 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* Subtle warm golden edge vignette */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse at center, transparent 48%, rgba(5,8,16,0.52) 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* Editorial headline stack safely above WordSyncedCaptions */}
      <div
        style={{
          position: 'absolute',
          bottom: isShort ? 320 : 148,
          left: isShort ? 64 : 110,
          right: isShort ? 64 : 110,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          gap: isShort ? 18 : 14,
          transform: `translateY(${(1 - textSpring) * 24}px)`,
          opacity: textSpring,
        }}
      >
        {kicker && (
          <div
            style={{
              transform: `scale(${badgeSpring})`,
              transformOrigin: 'left center',
              padding: isShort ? '10px 24px' : '8px 20px',
              borderRadius: 999,
              backgroundColor: 'rgba(245, 158, 11, 0.22)',
              border: `2px solid ${COLORS.gold}`,
              color: COLORS.goldLight,
              fontFamily: FONTS.mono,
              fontSize: isShort ? 22 : 18,
              fontWeight: 700,
              letterSpacing: 3,
              textTransform: 'uppercase',
            }}
          >
            {kicker}
          </div>
        )}

        <h2
          style={{
            margin: 0,
            maxWidth: isShort ? 940 : 1220,
            fontFamily: FONTS.serif,
            fontSize: isShort ? 68 : 66,
            fontWeight: 800,
            lineHeight: 1.08,
            color: COLORS.text,
            textShadow: '0 8px 28px rgba(0,0,0,0.85)',
          }}
        >
          {headline}
        </h2>

        {subheadline && (
          <p
            style={{
              margin: 0,
              maxWidth: isShort ? 880 : 1080,
              fontFamily: FONTS.sans,
              fontSize: isShort ? 32 : 28,
              fontWeight: 500,
              lineHeight: 1.32,
              color: 'rgba(248, 250, 252, 0.88)',
              textShadow: '0 4px 16px rgba(0,0,0,0.8)',
            }}
          >
            {subheadline}
          </p>
        )}
      </div>
    </AbsoluteFill>
  );
};
