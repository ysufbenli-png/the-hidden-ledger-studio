import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { ACCENT_MAP, COLORS, FONTS, SPRINGS } from '../theme/tokens';
import type { Scene } from '../schemas/storyboard';

type PhoneProps = Extract<Scene, { type: 'phone-mockup' }> & { isShort: boolean };

export const PhoneMockup: React.FC<PhoneProps> = ({
  appName,
  badge,
  headline,
  priceTag,
  subline,
  alertText,
  accent = 'red',
  isShort,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const color = ACCENT_MAP[accent].hex;
  const soft = ACCENT_MAP[accent].soft;

  const phoneEnter = spring({ frame, fps, config: SPRINGS.crisp });
  const alertEnter = spring({ frame: frame - 16, fps, config: SPRINGS.punch });
  const tapPulse = interpolate(frame % 36, [0, 36], [0.9, 2.1]);
  const tapOpacity = interpolate(frame % 36, [0, 18, 36], [0.85, 0.35, 0]);
  const lineGrow = interpolate(frame, [14, 30], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: isShort ? 'column' : 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: isShort ? 18 : 68,
        width: '100%',
        maxWidth: 1180,
      }}
    >
      {/* Realistic dark-mode smartphone chassis */}
      <div
        style={{
          width: isShort ? 470 : 390,
          height: isShort ? 780 : 660,
          borderRadius: 56,
          background: 'linear-gradient(165deg, #172033 0%, #0C1220 55%, #070B14 100%)',
          border: '6px solid #3B4961',
          boxShadow: `0 34px 100px rgba(0,0,0,0.78), 0 0 70px ${soft}, inset 0 1px 1px rgba(255,255,255,0.16)`,
          padding: '22px 26px 28px 26px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          transform: `translateY(${(1 - phoneEnter) * 44}px) scale(${0.93 + phoneEnter * 0.07})`,
          opacity: phoneEnter,
          position: 'relative',
        }}
      >
        {/* Top status bar + Dynamic Island */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 8px',
            marginBottom: 8,
            fontFamily: FONTS.sans,
            fontSize: 16,
            fontWeight: 700,
            color: COLORS.textMuted,
          }}
        >
          <span>9:41</span>
          <div
            style={{
              width: 116,
              height: 24,
              borderRadius: 99,
              backgroundColor: '#020617',
              border: '1px solid rgba(255,255,255,0.08)',
            }}
          />
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <div style={{ width: 4, height: 8, backgroundColor: COLORS.textMuted, borderRadius: 2 }} />
            <div style={{ width: 4, height: 11, backgroundColor: COLORS.textMuted, borderRadius: 2 }} />
            <div style={{ width: 4, height: 14, backgroundColor: COLORS.text, borderRadius: 2 }} />
            <div
              style={{
                width: 22,
                height: 11,
                borderRadius: 3,
                border: `1.5px solid ${COLORS.textMuted}`,
                marginLeft: 4,
                padding: 1.5,
              }}
            >
              <div style={{ width: '78%', height: '100%', backgroundColor: COLORS.green, borderRadius: 1 }} />
            </div>
          </div>
        </div>

        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            textAlign: 'center',
            gap: 20,
          }}
        >
          <div
            style={{
              fontFamily: FONTS.mono,
              fontSize: 18,
              color: COLORS.textMuted,
              letterSpacing: 3,
              textTransform: 'uppercase',
            }}
          >
            {appName}
          </div>

          {badge && (
            <div
              style={{
                padding: '9px 22px',
                borderRadius: 99,
                backgroundColor: soft,
                border: `1.5px solid ${color}`,
                color,
                fontFamily: FONTS.mono,
                fontSize: 19,
                fontWeight: 700,
                boxShadow: `0 0 22px ${soft}`,
              }}
            >
              {badge}
            </div>
          )}

          <div
            style={{
              fontFamily: FONTS.serif,
              fontSize: isShort ? 44 : 38,
              fontWeight: 700,
              lineHeight: 1.15,
              color: COLORS.text,
            }}
          >
            {headline}
          </div>

          {priceTag && (
            <div
              style={{
                fontFamily: FONTS.sans,
                fontSize: isShort ? 66 : 56,
                fontWeight: 800,
                color,
                textShadow: `0 0 32px ${soft}`,
              }}
            >
              {priceTag}
            </div>
          )}

          {subline && (
            <div
              style={{
                fontFamily: FONTS.sans,
                fontSize: 21,
                color: COLORS.textMuted,
                lineHeight: 1.38,
                padding: '8px 14px',
                borderRadius: 10,
                border: `1px dashed rgba(239,68,68,0.45)`,
                backgroundColor: 'rgba(239,68,68,0.06)',
              }}
            >
              {subline}
            </div>
          )}
        </div>

        {/* Fake CTA button with animated pulsing tap ring */}
        <div style={{ position: 'relative', width: '100%' }}>
          <div
            style={{
              width: '100%',
              padding: '19px 0',
              borderRadius: 18,
              background: `linear-gradient(135deg, ${color}, #DC2626)`,
              color: '#FFFFFF',
              textAlign: 'center',
              fontFamily: FONTS.sans,
              fontSize: 24,
              fontWeight: 800,
              letterSpacing: 1,
              boxShadow: `0 10px 28px ${soft}`,
            }}
          >
            CONTINUE
          </div>
          {/* Pulsing finger-tap indicator */}
          <div
            style={{
              position: 'absolute',
              right: 48,
              top: '50%',
              width: 34,
              height: 34,
              borderRadius: '50%',
              border: '3px solid #FFFFFF',
              transform: `translateY(-50%) scale(${tapPulse})`,
              opacity: tapOpacity,
              pointerEvents: 'none',
            }}
          />
          <div
            style={{
              position: 'absolute',
              right: 56,
              top: '50%',
              width: 18,
              height: 18,
              borderRadius: '50%',
              backgroundColor: 'rgba(255,255,255,0.85)',
              transform: 'translateY(-50%)',
              boxShadow: '0 0 12px rgba(255,255,255,0.8)',
              pointerEvents: 'none',
            }}
          />
        </div>
      </div>

      {/* Connecting callout beam on Short vertical layout */}
      {isShort && alertText && (
        <div
          style={{
            width: 3,
            height: 38 * lineGrow,
            background: `linear-gradient(180deg, ${color}, transparent)`,
            boxShadow: `0 0 12px ${color}`,
          }}
        />
      )}

      {/* Floating side callout */}
      {alertText && (
        <div
          style={{
            maxWidth: isShort ? 780 : 500,
            padding: '28px 34px',
            borderRadius: 20,
            backgroundColor: 'rgba(15,23,42,0.92)',
            border: `1px solid rgba(239,68,68,0.28)`,
            borderLeft: `6px solid ${color}`,
            boxShadow: `0 22px 64px rgba(0,0,0,0.68), 0 0 40px ${soft}`,
            transform: `scale(${alertEnter})`,
            opacity: alertEnter,
          }}
        >
          <div
            style={{
              fontFamily: FONTS.mono,
              fontSize: 18,
              color,
              letterSpacing: 2.5,
              marginBottom: 10,
              fontWeight: 700,
            }}
          >
            ⚠ DARK PATTERN DETECTED
          </div>
          <div
            style={{
              fontFamily: FONTS.sans,
              fontSize: isShort ? 33 : 34,
              fontWeight: 600,
              lineHeight: 1.32,
              color: COLORS.text,
            }}
          >
            {alertText}
          </div>
        </div>
      )}
    </div>
  );
};
