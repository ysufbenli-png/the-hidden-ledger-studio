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
  const highlightSweep = interpolate(frame, [14, 44], [0, 100], {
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
        position: 'relative',
        width: '100%',
        maxWidth: isShort ? 910 : 1080,
        backgroundColor: '#F3EFE4',
        backgroundImage:
          'repeating-linear-gradient(0deg, rgba(15,23,42,0.015) 0px, rgba(15,23,42,0.015) 2px, transparent 2px, transparent 5px)',
        color: '#0F172A',
        borderRadius: 12,
        padding: isShort ? '50px 46px 46px 46px' : '52px 68px 46px 68px',
        boxShadow: '0 38px 110px rgba(0,0,0,0.78), 0 0 0 1px rgba(255,255,255,0.2)',
        transform: `perspective(1200px) rotateX(${(1 - cardEnter) * 6}deg) rotate(${isShort ? -1.4 : -0.9}deg) translateY(${(1 - cardEnter) * 40}px)`,
        opacity: cardEnter,
        borderTop: `9px solid ${COLORS.gold}`,
      }}
    >
      {/* Masthead */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderBottom: '3px double #0F172A',
          paddingBottom: 14,
          marginBottom: 22,
        }}
      >
        <span
          style={{
            fontFamily: FONTS.serif,
            fontSize: isShort ? 29 : 27,
            fontWeight: 800,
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
              fontSize: isShort ? 18 : 16,
              fontWeight: 700,
              color: '#475569',
              backgroundColor: 'rgba(15,23,42,0.07)',
              padding: '4px 10px',
              borderRadius: 4,
            }}
          >
            {dateLabel}
          </span>
        )}
      </div>

      {/* Faux blurred lead lines for editorial realism */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 18, opacity: 0.22 }}>
        <div style={{ height: 7, width: '92%', backgroundColor: '#334155', borderRadius: 2 }} />
        <div style={{ height: 7, width: '76%', backgroundColor: '#334155', borderRadius: 2 }} />
      </div>

      <h2
        style={{
          margin: '0 0 22px 0',
          fontFamily: FONTS.serif,
          fontSize: isShort ? 46 : 48,
          fontWeight: 800,
          lineHeight: 1.13,
          color: '#0B0F19',
        }}
      >
        {headline}
      </h2>

      <p
        style={{
          margin: 0,
          fontFamily: FONTS.serif,
          fontSize: isShort ? 33 : 31,
          lineHeight: 1.58,
          color: '#1E293B',
        }}
      >
        “{before}
        {match && (
          <span
            style={{
              backgroundImage:
                'linear-gradient(120deg, rgba(245,158,11,0.58) 0%, rgba(252,211,77,0.58) 100%)',
              backgroundRepeat: 'no-repeat',
              backgroundSize: `${highlightSweep}% 94%`,
              backgroundPosition: '0 62%',
              padding: '1px 5px',
              borderRadius: 3,
              fontWeight: 700,
              color: '#0B0F19',
            }}
          >
            {match}
          </span>
        )}
        {after}”
      </p>

      {/* Faux footer columns */}
      <div
        style={{
          marginTop: 26,
          paddingTop: 14,
          borderTop: '1px solid rgba(15,23,42,0.18)',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 20,
          opacity: 0.2,
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ height: 6, width: '100%', backgroundColor: '#334155', borderRadius: 2 }} />
          <div style={{ height: 6, width: '80%', backgroundColor: '#334155', borderRadius: 2 }} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ height: 6, width: '95%', backgroundColor: '#334155', borderRadius: 2 }} />
          <div style={{ height: 6, width: '68%', backgroundColor: '#334155', borderRadius: 2 }} />
        </div>
      </div>
    </div>
  );
};
