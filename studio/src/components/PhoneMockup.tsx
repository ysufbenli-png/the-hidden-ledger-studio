import React from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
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
  const alertEnter = spring({ frame: frame - 18, fps, config: SPRINGS.punch });

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: isShort ? 'column' : 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: isShort ? 36 : 72,
        width: '100%',
        maxWidth: 1180,
      }}
    >
      {/* Phone chassis */}
      <div
        style={{
          width: isShort ? 460 : 380,
          height: isShort ? 760 : 650,
          borderRadius: 52,
          backgroundColor: '#0F172A',
          border: '6px solid #334155',
          boxShadow: `0 30px 90px rgba(0,0,0,0.72), 0 0 60px ${soft}`,
          padding: '28px 26px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          transform: `translateY(${(1 - phoneEnter) * 50}px) scale(${0.92 + phoneEnter * 0.08})`,
          opacity: phoneEnter,
          position: 'relative',
        }}
      >
        {/* Notch */}
        <div
          style={{
            width: 120,
            height: 22,
            borderRadius: 99,
            backgroundColor: '#020617',
            margin: '0 auto 12px auto',
          }}
        />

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
                padding: '8px 20px',
                borderRadius: 99,
                backgroundColor: soft,
                border: `1.5px solid ${color}`,
                color,
                fontFamily: FONTS.mono,
                fontSize: 20,
                fontWeight: 700,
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
                fontSize: isShort ? 64 : 54,
                fontWeight: 800,
                color,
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
                lineHeight: 1.35,
              }}
            >
              {subline}
            </div>
          )}
        </div>

        {/* Fake CTA button */}
        <div
          style={{
            width: '100%',
            padding: '18px 0',
            borderRadius: 18,
            backgroundColor: color,
            color: '#0B0F19',
            textAlign: 'center',
            fontFamily: FONTS.sans,
            fontSize: 24,
            fontWeight: 800,
            letterSpacing: 0.5,
          }}
        >
          CONTINUE
        </div>
      </div>

      {/* Floating side callout */}
      {alertText && (
        <div
          style={{
            maxWidth: isShort ? 760 : 500,
            padding: '28px 34px',
            borderRadius: 20,
            backgroundColor: 'rgba(17,24,39,0.92)',
            borderLeft: `6px solid ${color}`,
            boxShadow: '0 20px 60px rgba(0,0,0,0.6)',
            transform: `scale(${alertEnter})`,
            opacity: alertEnter,
          }}
        >
          <div
            style={{
              fontFamily: FONTS.mono,
              fontSize: 18,
              color,
              letterSpacing: 2,
              marginBottom: 8,
            }}
          >
            DARK PATTERN DETECTED
          </div>
          <div
            style={{
              fontFamily: FONTS.sans,
              fontSize: isShort ? 32 : 34,
              fontWeight: 600,
              lineHeight: 1.3,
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
