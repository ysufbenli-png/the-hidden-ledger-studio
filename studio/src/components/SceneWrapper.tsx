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
  bgmStyle?: 'documentary' | 'gameshow' | 'fun-gameshow';
  noFadeIn?: boolean;
  noFadeOut?: boolean;
  staticCamera?: boolean;
}

export const SceneWrapper: React.FC<SceneWrapperProps> = ({
  children,
  durationInFrames,
  isShort,
  seriesLabel,
  source,
  sceneIndex,
  totalScenes,
  bgmStyle = 'documentary',
  noFadeIn = false,
  noFadeOut = false,
  staticCamera = false,
}) => {
  const frame = useCurrentFrame();
  const { width, fps } = useVideoConfig();

  const isFun = bgmStyle === 'fun-gameshow';

  // Snappy spring zoom-in entrance (disabled cleanly between consecutive wheel scenes)
  const enterSpring = spring({ frame, fps, config: SPRINGS.crisp });
  const fadeIn = noFadeIn
    ? 1
    : interpolate(frame, [0, 5], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
  const fadeOut = noFadeOut
    ? 1
    : interpolate(
        frame,
        [Math.max(6, durationInFrames - 6), durationInFrames],
        [1, 0],
        {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        }
      );
  const cameraScale = staticCamera
    ? 1
    : interpolate(frame, [0, Math.max(1, durationInFrames)], [0.99, 1.038], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
  const enterLift = noFadeIn ? 0 : (1 - enterSpring) * 18;
  const flashOpacity = noFadeIn
    ? 0
    : interpolate(frame, [0, 4], [0.10, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });

  const safe = isShort ? SAFE_ZONES.short : SAFE_ZONES.longform;
  const counterLabel = `${String(sceneIndex + 1).padStart(2, '0')} / ${String(totalScenes).padStart(2, '0')}`;

  return (
    <AbsoluteFill style={{ opacity: fadeIn * fadeOut }}>
      {/* Subtle cut-hit light sheen */}
      {flashOpacity > 0 && (
        <AbsoluteFill
          style={{
            background: `radial-gradient(circle at center, rgba(245,158,11,${flashOpacity}) 0%, transparent 65%)`,
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Top brand bar */}
      <div
        style={{
          position: 'absolute',
          top: isShort ? 44 : 34,
          left: safe.horizontal,
          right: safe.horizontal,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          zIndex: 20,
        }}
      >
        {isFun ? (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: isShort ? '10px 22px' : '8px 18px',
              borderRadius: 999,
              backgroundColor: 'rgba(255,255,255,0.16)',
              border: '2px solid rgba(255,255,255,0.65)',
              boxShadow: '0 6px 20px rgba(30,27,75,0.22)',
            }}
          >
            <div
              style={{
                width: 14,
                height: 14,
                borderRadius: '50%',
                backgroundColor: '#FDE047',
                boxShadow: '0 0 12px #FDE047',
              }}
            />
            <span
              style={{
                fontFamily: FONTS.display,
                fontSize: isShort ? 26 : 20,
                fontWeight: 700,
                letterSpacing: 3,
                color: '#FFFFFF',
                textTransform: 'uppercase',
              }}
            >
              {seriesLabel}
            </span>
          </div>
        ) : (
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
        )}

        {isShort && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 14,
            }}
          >
            {!isFun && (
              <div
                style={{
                  height: 2,
                  width: 52,
                  background: `linear-gradient(90deg, transparent, ${COLORS.gold})`,
                }}
              />
            )}
            <span
              style={{
                fontFamily: isFun ? FONTS.display : FONTS.mono,
                fontSize: isFun ? 22 : 20,
                fontWeight: 700,
                color: isFun ? '#1E1B4B' : COLORS.gold,
                letterSpacing: 1.5,
                padding: isFun ? '6px 16px' : '4px 12px',
                borderRadius: 999,
                border: isFun ? '2px solid #FFFFFF' : `1px solid ${COLORS.borderGold}`,
                backgroundColor: isFun ? '#FDE047' : 'rgba(11,15,25,0.65)',
                boxShadow: isFun ? '0 4px 14px rgba(30,27,75,0.25)' : undefined,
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
          paddingTop: staticCamera ? 0 : safe.top,
          paddingBottom: staticCamera ? 0 : safe.bottom,
          paddingLeft: staticCamera ? 0 : safe.horizontal,
          paddingRight: staticCamera ? 0 : safe.horizontal,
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
