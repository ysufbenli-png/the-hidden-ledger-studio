import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS } from '../theme/tokens';

const PARTICLES = Array.from({ length: 20 }, (_, i) => ({
  x: ((i * 37) % 94) + 3,
  y: ((i * 53) % 90) + 5,
  size: (i % 3) * 2.5 + 2.6,
  speed: 0.08 + (i % 5) * 0.035,
  colorIdx: i % 3,
  phase: i * 1.3,
}));

export const FilmBackdrop: React.FC<{
  isShort?: boolean;
  bgmStyle?: 'documentary' | 'gameshow' | 'fun-gameshow';
  visualTheme?: 'dark' | 'warm-editorial';
}> = ({
  isShort = false,
  bgmStyle = 'documentary',
  visualTheme = 'dark',
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const glowX = interpolate(frame % 300, [0, 150, 300], [42, 58, 42]);
  const glowY = isShort
    ? interpolate(frame % 360, [0, 180, 360], [30, 44, 30])
    : interpolate(frame % 360, [0, 180, 360], [36, 48, 36]);
  const gridOffset = (frame * 0.3) % 80;
  const beamShift = interpolate(frame % 420, [0, 210, 420], [-12, 12, -12]);
  const progress = Math.min(1, frame / Math.max(1, durationInFrames - 1));

  if (visualTheme === 'warm-editorial' && bgmStyle !== 'fun-gameshow') {
    return (
      <AbsoluteFill style={{ backgroundColor: '#F6F1E7', overflow: 'hidden' }}>
        {/* Sunlit sandstone-ivory archival paper */}
        <AbsoluteFill
          style={{
            background: 'linear-gradient(155deg, #F8F4EC 0%, #EFE6D5 100%)',
          }}
        />
        {/* Warm diagonal golden sunlight wash */}
        <div
          style={{
            position: 'absolute',
            top: '-30%',
            left: `${16 + beamShift * 0.5}%`,
            width: isShort ? '55%' : '36%',
            height: '160%',
            background:
              'linear-gradient(90deg, transparent 0%, rgba(217,119,6,0.08) 50%, transparent 100%)',
            transform: 'rotate(-18deg)',
            pointerEvents: 'none',
          }}
        />
        {/* Subtle architectural drafting grid */}
        <AbsoluteFill
          style={{
            backgroundImage:
              'linear-gradient(rgba(30,41,59,0.048) 1px, transparent 1px), linear-gradient(90deg, rgba(30,41,59,0.048) 1px, transparent 1px)',
            backgroundSize: '64px 64px',
            backgroundPosition: `${gridOffset * 0.4}px ${gridOffset * 0.25}px`,
          }}
        />
        {/* Gentle floating gold & slate dust motes */}
        <AbsoluteFill style={{ pointerEvents: 'none' }}>
          {PARTICLES.slice(0, 14).map((p, idx) => {
            const yPos = (p.y - frame * (p.speed * 0.5) + 200) % 100;
            const xDrift = p.x + Math.sin(frame * 0.015 + p.phase) * 1.1;
            const opacity = 0.08 + 0.08 * Math.sin(frame * 0.03 + p.phase);
            const isGold = idx % 2 === 0;
            return (
              <div
                key={idx}
                style={{
                  position: 'absolute',
                  left: `${xDrift}%`,
                  top: `${yPos}%`,
                  width: p.size * 1.1,
                  height: p.size * 1.1,
                  borderRadius: '50%',
                  backgroundColor: isGold ? '#D97706' : '#334155',
                  opacity,
                }}
              />
            );
          })}
        </AbsoluteFill>
        {/* Crisp warm paper edge vignette */}
        <AbsoluteFill
          style={{
            background:
              'radial-gradient(ellipse at center, transparent 60%, rgba(120, 96, 68, 0.14) 100%)',
          }}
        />
        {/* Burgundy-to-gold editorial top progress bar */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: isShort ? 7 : 5,
            backgroundColor: 'rgba(30,41,59,0.10)',
            zIndex: 50,
          }}
        >
          <div
            style={{
              width: `${progress * 100}%`,
              height: '100%',
              background: 'linear-gradient(90deg, #991B1B, #D97706)',
            }}
          />
        </div>
      </AbsoluteFill>
    );
  }

  if (bgmStyle === 'fun-gameshow') {
    const bubbleColors = ['#FDE047', '#FB7185', '#34D399', '#38BDF8', '#F472B6'];
    const rayAngle = (frame * 0.16) % 360;
    return (
      <AbsoluteFill style={{ backgroundColor: '#4F46E5', overflow: 'hidden' }}>
        {/* Cheerful bright turquoise-sky-to-indigo TV game show stage */}
        <AbsoluteFill
          style={{
            background:
              'radial-gradient(circle at 50% 34%, #2DD4BF 0%, #0EA5E9 34%, #4F46E5 78%, #312E81 100%)',
          }}
        />

        {/* Slowly rotating carnival / TV-studio sunburst rays */}
        <AbsoluteFill
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              position: 'absolute',
              width: isShort ? 2600 : 2800,
              height: isShort ? 2600 : 2800,
              top: isShort ? '34%' : '45%',
              left: '50%',
              transform: `translate(-50%, -50%) rotate(${rayAngle}deg)`,
              background:
                'repeating-conic-gradient(from 0deg, rgba(255,255,255,0.12) 0deg 12deg, rgba(255,255,255,0) 12deg 24deg)',
              borderRadius: '50%',
            }}
          />
        </AbsoluteFill>

        {/* Warm sunny spotlight glow behind wheel */}
        <AbsoluteFill
          style={{
            background:
              `radial-gradient(circle at 50% ${isShort ? 34 : 44}%, rgba(254,240,138,0.28) 0%, transparent 44%)`,
            pointerEvents: 'none',
          }}
        />

        {/* Cheerful floating confetti & pastel bokeh bubbles */}
        <AbsoluteFill style={{ pointerEvents: 'none' }}>
          {PARTICLES.map((p, idx) => {
            const yPos = (p.y - frame * (p.speed * 1.15) + 200) % 100;
            const xDrift = p.x + Math.sin(frame * 0.03 + p.phase) * 2.2;
            const color = bubbleColors[idx % bubbleColors.length];
            const size = p.size * 2.6 + (idx % 3) * 5;
            const opacity = 0.22 + 0.16 * Math.sin(frame * 0.045 + p.phase);
            return (
              <div
                key={idx}
                style={{
                  position: 'absolute',
                  left: `${xDrift}%`,
                  top: `${yPos}%`,
                  width: size,
                  height: size,
                  borderRadius: idx % 4 === 0 ? 8 : '50%',
                  transform: `rotate(${frame * 1.1 + idx * 35}deg)`,
                  backgroundColor: color,
                  opacity,
                  boxShadow: `0 0 ${size * 0.8}px ${color}`,
                }}
              />
            );
          })}
        </AbsoluteFill>

        {/* Soft bottom radial depth so cards pop nicely */}
        <AbsoluteFill
          style={{
            background:
              'radial-gradient(ellipse at 50% 42%, transparent 56%, rgba(49, 46, 129, 0.36) 100%)',
            pointerEvents: 'none',
          }}
        />

        {/* Rainbow-gold top progress bar */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: isShort ? 10 : 7,
            backgroundColor: 'rgba(255,255,255,0.22)',
            zIndex: 50,
          }}
        >
          <div
            style={{
              width: `${progress * 100}%`,
              height: '100%',
              background: 'linear-gradient(90deg, #FACC15, #FB7185, #34D399)',
              boxShadow: '0 0 18px rgba(250,204,21,0.85)',
              borderRadius: '0 6px 6px 0',
            }}
          />
        </div>
      </AbsoluteFill>
    );
  }

  if (bgmStyle === 'gameshow') {
    const particleColors = ['#FACC15', '#38BDF8', '#FB7185'];
    return (
      <AbsoluteFill style={{ backgroundColor: '#12308F', overflow: 'hidden' }}>
        {/* Vibrant Prime-Time TV Royal Blue + Cyan Sunburst */}
        <AbsoluteFill
          style={{
            background: `radial-gradient(circle at ${glowX}% ${glowY}%, #2563EB 0%, #1D4ED8 42%, #0F2773 100%)`,
          }}
        />

        {/* Energetic Cyan & Coral Stage Lighting */}
        <AbsoluteFill
          style={{
            background: `radial-gradient(circle at ${isShort ? 85 : 90}% 18%, rgba(6,182,212,0.34) 0%, transparent 48%)`,
          }}
        />
        <AbsoluteFill
          style={{
            background: `radial-gradient(circle at ${isShort ? 14 : 10}% 86%, rgba(251,113,133,0.22) 0%, transparent 44%)`,
          }}
        />

        {/* Crossing Prime-Time Spotlights */}
        <div
          style={{
            position: 'absolute',
            top: '-30%',
            left: `${12 + beamShift}%`,
            width: isShort ? '42%' : '28%',
            height: '160%',
            background:
              'linear-gradient(90deg, transparent 0%, rgba(250,204,21,0.12) 50%, transparent 100%)',
            transform: 'rotate(-20deg)',
            pointerEvents: 'none',
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: '-30%',
            right: `${12 - beamShift}%`,
            width: isShort ? '40%' : '26%',
            height: '160%',
            background:
              'linear-gradient(90deg, transparent 0%, rgba(56,189,248,0.12) 50%, transparent 100%)',
            transform: 'rotate(20deg)',
            pointerEvents: 'none',
          }}
        />

        {/* Crisp studio stage grid */}
        <AbsoluteFill
          style={{
            backgroundImage: `linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)`,
            backgroundSize: '84px 84px',
            backgroundPosition: `${gridOffset}px ${gridOffset * 0.6}px`,
          }}
        />

        {/* Lively floating yellow / cyan / coral studio bokeh */}
        <AbsoluteFill style={{ pointerEvents: 'none' }}>
          {PARTICLES.map((p, idx) => {
            const yPos = (p.y - frame * p.speed + 200) % 100;
            const xDrift = p.x + Math.sin(frame * 0.025 + p.phase) * 1.8;
            const opacity = 0.24 + 0.22 * Math.sin(frame * 0.05 + p.phase);
            const pColor = particleColors[p.colorIdx];
            return (
              <div
                key={idx}
                style={{
                  position: 'absolute',
                  left: `${xDrift}%`,
                  top: `${yPos}%`,
                  width: p.size * 1.4,
                  height: p.size * 1.4,
                  borderRadius: '50%',
                  backgroundColor: pColor,
                  opacity,
                  boxShadow: `0 0 ${p.size * 4}px ${pColor}`,
                }}
              />
            );
          })}
        </AbsoluteFill>

        {/* Soft bright edge vignette (no gloomy black!) */}
        <AbsoluteFill
          style={{
            background:
              'radial-gradient(ellipse at center, transparent 52%, rgba(9, 24, 72, 0.48) 100%)',
          }}
        />

        {/* Bright sunny yellow top progress bar */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: isShort ? 8 : 6,
            backgroundColor: 'rgba(255,255,255,0.18)',
            zIndex: 50,
          }}
        >
          <div
            style={{
              width: `${progress * 100}%`,
              height: '100%',
              background: 'linear-gradient(90deg, #FACC15, #FDE047, #FB7185)',
              boxShadow: '0 0 16px #FACC15',
            }}
          />
        </div>
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.bgDeep, overflow: 'hidden' }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${glowX}% ${glowY}%, rgba(245,158,11,0.16) 0%, rgba(11,15,25,0.92) 48%, ${COLORS.bgDeep} 100%)`,
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${isShort ? 82 : 88}% 86%, rgba(56,189,248,0.12) 0%, transparent 46%)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: '-30%',
          left: `${18 + beamShift}%`,
          width: isShort ? '48%' : '32%',
          height: '160%',
          background:
            'linear-gradient(90deg, transparent 0%, rgba(245,158,11,0.045) 50%, transparent 100%)',
          transform: 'rotate(-18deg)',
          pointerEvents: 'none',
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(rgba(248,250,252,0.042) 1px, transparent 1px), linear-gradient(90deg, rgba(248,250,252,0.042) 1px, transparent 1px)`,
          backgroundSize: '80px 80px',
          backgroundPosition: `${gridOffset}px ${gridOffset * 0.6}px`,
        }}
      />
      <AbsoluteFill style={{ pointerEvents: 'none' }}>
        {PARTICLES.map((p, idx) => {
          const yPos = (p.y - frame * p.speed + 200) % 100;
          const xDrift = p.x + Math.sin(frame * 0.02 + p.phase) * 1.4;
          const opacity = 0.14 + 0.16 * Math.sin(frame * 0.04 + p.phase);
          const isGold = p.colorIdx !== 0;
          return (
            <div
              key={idx}
              style={{
                position: 'absolute',
                left: `${xDrift}%`,
                top: `${yPos}%`,
                width: p.size,
                height: p.size,
                borderRadius: '50%',
                backgroundColor: isGold ? COLORS.gold : COLORS.blue,
                opacity,
                boxShadow: `0 0 ${p.size * 3.5}px ${isGold ? COLORS.gold : COLORS.blue}`,
              }}
            />
          );
        })}
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse at center, transparent 42%, rgba(2, 4, 10, 0.80) 100%)',
        }}
      />
      <AbsoluteFill style={{ opacity: 0.055, mixBlendMode: 'overlay' }}>
        <svg width="100%" height="100%">
          <filter id="ledger-grain-v2">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.80"
              numOctaves="2"
              seed={Math.floor(frame / 2)}
            />
          </filter>
          <rect width="100%" height="100%" filter="url(#ledger-grain-v2)" />
        </svg>
      </AbsoluteFill>
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: isShort ? 7 : 5,
          backgroundColor: 'rgba(248,250,252,0.08)',
          zIndex: 50,
        }}
      >
        <div
          style={{
            width: `${progress * 100}%`,
            height: '100%',
            background: `linear-gradient(90deg, ${COLORS.gold}, ${COLORS.goldLight})`,
            boxShadow: `0 0 14px ${COLORS.gold}`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
