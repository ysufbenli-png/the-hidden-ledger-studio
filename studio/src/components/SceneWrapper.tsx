import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONTS, SAFE_ZONES } from '../theme/tokens';

interface SceneWrapperProps {
  children: React.ReactNode;
  durationInFrames: number;
  isShort: boolean;
  seriesLabel: string;
  source?: string;
}

export const SceneWrapper: React.FC<SceneWrapperProps> = ({
  children,
  durationInFrames,
  isShort,
  seriesLabel,
  source,
}) => {
  const frame = useCurrentFrame();
  const { width } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, 8], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const fadeOut = interpolate(
    frame,
    [Math.max(8, durationInFrames - 8), durationInFrames],
    [1, 0],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }
  );
  const cameraScale = interpolate(frame, [0, Math.max(1, durationInFrames)], [1.0, 1.032], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const safe = isShort ? SAFE_ZONES.short : SAFE_ZONES.longform;

  return (
    <AbsoluteFill style={{ opacity: fadeIn * fadeOut }}>
      {/* Top editorial brand bar */}
      <div
        style={{
          position: 'absolute',
          top: isShort ? 62 : 40,
          left: safe.horizontal,
          right: safe.horizontal,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          zIndex: 20,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              width: 10,
              height: 10,
              backgroundColor: COLORS.gold,
              transform: 'rotate(45deg)',
              boxShadow: `0 0 12px ${COLORS.gold}`,
            }}
          />
          <span
            style={{
              fontFamily: FONTS.sans,
              fontSize: isShort ? 22 : 18,
              fontWeight: 700,
              letterSpacing: 4,
              color: COLORS.textMuted,
              textTransform: 'uppercase',
            }}
          >
            {seriesLabel}
          </span>
        </div>
        <div
          style={{
            height: 2,
            width: isShort ? 90 : 140,
            background: `linear-gradient(90deg, ${COLORS.gold}, transparent)`,
          }}
        />
      </div>

      {/* Main content with subtle documentary camera drift */}
      <AbsoluteFill
        style={{
          transform: `scale(${cameraScale})`,
          paddingTop: safe.top,
          paddingBottom: safe.bottom,
          paddingLeft: safe.horizontal,
          paddingRight: safe.horizontal,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        {children}
      </AbsoluteFill>

      {/* Source citation footer */}
      {source && (
        <div
          style={{
            position: 'absolute',
            bottom: isShort ? 285 : 34,
            left: safe.horizontal,
            maxWidth: width - safe.horizontal * 2,
            fontFamily: FONTS.mono,
            fontSize: isShort ? 19 : 16,
            color: COLORS.textDim,
            letterSpacing: 0.6,
            zIndex: 20,
          }}
        >
          SOURCE: {source}
        </div>
      )}
    </AbsoluteFill>
  );
};
