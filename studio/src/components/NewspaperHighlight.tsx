import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONTS, SPRINGS } from '../theme/tokens';
import type { Scene } from '../schemas/storyboard';

type NewsProps = Extract<Scene, { type: 'newspaper-quote' }> & { isShort: boolean };

export const NewspaperHighlight: React.FC<NewsProps> = ({
  publication,
  dateLabel,
  headline,
  quote,
  highlightText,
  isShort,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardEnter = spring({ frame, fps, config: SPRINGS.crisp });
  const highlightSweep = interpolate(frame, [16, 46], [0, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const idx = quote.toLowerCase().indexOf(highlightText.toLowerCase());
  const before = idx >= 0 ? quote.slice(0, idx) : quote;
  const match = idx >= 0 ? quote.slice(idx, idx + highlightText.length) : '';
  const after = idx >= 0 ? quote.slice(idx + highlightText.length) : '';

  return (
    <div
      style={{
        width: '100%',
        maxWidth: isShort ? 900 : 1060,
        backgroundColor: '#F4F1EA',
        color: '#0F172A',
        borderRadius: 12,
        padding: isShort ? '52px 46px' : '54px 68px',
        boxShadow: '0 32px 90px rgba(0,0,0,0.68)',
        transform: `translateY(${(1 - cardEnter) * 44}px) rotate(${isShort ? -1.2 : -0.8}deg)`,
        opacity: cardEnter,
        borderTop: `8px solid ${COLORS.gold}`,
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderBottom: '2px solid #0F172A',
          paddingBottom: 14,
          marginBottom: 24,
        }}
      >
        <span
          style={{
            fontFamily: FONTS.serif,
            fontSize: isShort ? 30 : 28,
            fontWeight: 700,
            letterSpacing: 1.5,
            textTransform: 'uppercase',
          }}
        >
          {publication}
        </span>
        {dateLabel && (
          <span
            style={{
              fontFamily: FONTS.mono,
              fontSize: isShort ? 20 : 18,
              color: '#475569',
            }}
          >
            {dateLabel}
          </span>
        )}
      </div>

      <h2
        style={{
          margin: '0 0 22px 0',
          fontFamily: FONTS.serif,
          fontSize: isShort ? 44 : 46,
          lineHeight: 1.15,
          color: '#0B0F19',
        }}
      >
        {headline}
      </h2>

      <p
        style={{
          margin: 0,
          fontFamily: FONTS.serif,
          fontSize: isShort ? 32 : 30,
          lineHeight: 1.55,
          color: '#1E293B',
        }}
      >
        “{before}
        {match && (
          <span
            style={{
              backgroundImage: `linear-gradient(120deg, rgba(245,158,11,0.52) 0%, rgba(245,158,11,0.52) 100%)`,
              backgroundRepeat: 'no-repeat',
              backgroundSize: `${highlightSweep}% 92%`,
              backgroundPosition: '0 60%',
              padding: '0 4px',
              fontWeight: 700,
              color: '#0B0F19',
            }}
          >
            {match}
          </span>
        )}
        {after}”
      </p>
    </div>
  );
};
