import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONTS, SAFE_ZONES, SPRINGS } from '../theme/tokens';

interface SceneWrapperProps {
  children: React.ReactNode;
  durationInFrames: number;
  isShort: boolean;
  seriesLabel: string;
  source?: string;
  sceneIndex: number;
  totalScenes: number;
}

export const SceneWrapper: React.FC<SceneWrapperProps> = ({
  children,
  durationInFrames,
  isShort,
  seriesLabel,
  source,
  sceneIndex,
  totalScenes,
}) => {
  const frame = useCurrentFrame();
  const { width, fps } = useVideoConfig();

  // Snappy spring zoom-in entrance (no sluggish dark dip)
  const enterSpring = spring({ frame, fps, config: SPRINGS.crisp });
  const fadeIn = interpolate(frame, [0, 5], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const fadeOut = interpolate(
    frame,
    [Math.max(6, durationInFrames - 6), durationInFrames],
    [1, 0],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }
  );
  const cameraScale = interpolate(frame, [0, Math.max(1, durationInFrames)], [0.99, 1.038], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const enterLift = (1 - enterSpring) * 18;
  const flashOpacity = interpolate(frame, [0, 4], [0.10, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const safe = isShort ? SAFE_ZONES.short : SAFE_ZONES.longform;
  const counterLabel = `${String(sceneIndex + 1).padStart(2, '0')} / ${String(totalScenes).padStart(2, '0')}`;

  return (
    <AbsoluteFill style={{ opacity: fadeIn * fadeOut }}>
      {/* Subtle cut-hit light sheen */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at center, rgba(245,158,11,${flashOpacity}) 0%, transparent 65%)`,
          pointerEvents: 'none',
        }}
      />

      {/* Top editorial brand bar */}
      <div
        style={{
          position: 'absolute',
          top: isShort ? 58 : 38,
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
              width: 11,
              height: 11,
              backgroundColor: COLORS.gold,
              transform: 'rotate(45deg)',
              boxShadow: `0 0 14px ${COLORS.gold}`,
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

        {isShort && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 14,
            }}
          >
            <div
              style={{
                height: 2,
                width: 52,
                background: `linear-gradient(90deg, transparent, ${COLORS.gold})`,
              }}
            />
            <span
              style={{
                fontFamily: FONTS.mono,
                fontSize: 20,
                fontWeight: 700,
                color: COLORS.gold,
                letterSpacing: 1.5,
                padding: '4px 12px',
                borderRadius: 999,
                border: `1px solid ${COLORS.borderGold}`,
                backgroundColor: 'rgba(11,15,25,0.65)',
              }}
            >
              {counterLabel}
            </span>
          </div>
        )}
      </div>

      {/* Main content with continuous cinema camera drift */}
      <AbsoluteFill
        style={{
          transform: `translateY(${enterLift}px) scale(${cameraScale})`,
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

      {/* Source citation badge */}
      {source && (
        <div
          style={{
            position: 'absolute',
            bottom: isShort ? 286 : 34,
            left: safe.horizontal,
            maxWidth: width - safe.horizontal * 2,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            zIndex: 20,
          }}
        >
          <div style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: COLORS.gold }} />
          <span
            style={{
              fontFamily: FONTS.mono,
              fontSize: isShort ? 18 : 15,
              color: COLORS.textMuted,
              letterSpacing: 0.7,
            }}
          >
            SOURCE: {source}
          </span>
        </div>
      )}
    </AbsoluteFill>
  );
};
