import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { ACCENT_MAP, COLORS, FONTS, SPRINGS } from '../theme/tokens';
import type { Scene } from '../schemas/storyboard';

type ChartProps = Extract<Scene, { type: 'animated-chart' }> & { isShort: boolean };

export const AnimatedChart: React.FC<ChartProps> = ({
  chartType,
  title,
  unitPrefix = '',
  unitSuffix = '',
  callout,
  data,
  accent = 'gold',
  isShort,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const accentColor = ACCENT_MAP[accent].hex;
  const maxVal = Math.max(...data.map((d) => d.value), 1);

  const cardEnter = spring({ frame, fps, config: SPRINGS.crisp });
  const chartW = isShort ? 820 : 1080;
  const chartH = isShort ? 440 : 380;
  const padX = 56;
  const padY = 48;
  const innerW = chartW - padX * 2;
  const innerH = chartH - padY * 2;

  const lineProgress = interpolate(frame, [8, 48], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const points = data.map((d, i) => {
    const x = padX + (data.length === 1 ? innerW / 2 : (i / (data.length - 1)) * innerW);
    const y = padY + innerH - (d.value / maxVal) * innerH;
    return { ...d, x, y };
  });

  const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const barSlotW = innerW / data.length;
  const barW = Math.min(110, barSlotW * 0.56);

  return (
    <div
      style={{
        width: '100%',
        maxWidth: isShort ? 940 : 1240,
        padding: isShort ? '48px 36px' : '46px 56px',
        borderRadius: 28,
        backgroundColor: 'rgba(17,24,39,0.88)',
        border: `1.5px solid ${COLORS.border}`,
        boxShadow: '0 24px 80px rgba(0,0,0,0.55)',
        transform: `translateY(${(1 - cardEnter) * 32}px)`,
        opacity: cardEnter,
        display: 'flex',
        flexDirection: 'column',
        gap: 24,
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 16,
          flexWrap: 'wrap',
        }}
      >
        <div
          style={{
            fontFamily: FONTS.serif,
            fontSize: isShort ? 42 : 44,
            fontWeight: 700,
            color: COLORS.text,
          }}
        >
          {title}
        </div>
        {callout && (
          <div
            style={{
              padding: '8px 18px',
              borderRadius: 999,
              backgroundColor: ACCENT_MAP[accent].soft,
              border: `1px solid ${accentColor}`,
              color: accentColor,
              fontFamily: FONTS.mono,
              fontSize: isShort ? 22 : 18,
              fontWeight: 700,
            }}
          >
            {callout}
          </div>
        )}
      </div>

      <svg width="100%" viewBox={`0 0 ${chartW} ${chartH}`} style={{ overflow: 'visible' }}>
        {/* Horizontal gridlines */}
        {[0, 0.25, 0.5, 0.75, 1].map((t) => {
          const y = padY + innerH * (1 - t);
          return (
            <line
              key={t}
              x1={padX}
              x2={chartW - padX}
              y1={y}
              y2={y}
              stroke="rgba(248,250,252,0.09)"
              strokeDasharray="6 6"
            />
          );
        })}

        {chartType === 'bar' ? (
          data.map((d, i) => {
            const p = spring({ frame: frame - i * 5 - 4, fps, config: SPRINGS.crisp });
            const h = (d.value / maxVal) * innerH * Math.max(0, p);
            const x = padX + i * barSlotW + (barSlotW - barW) / 2;
            const y = padY + innerH - h;
            const fill = d.highlight ? accentColor : '#334155';
            return (
              <g key={d.label}>
                <rect
                  x={x}
                  y={y}
                  width={barW}
                  height={h}
                  rx={10}
                  fill={fill}
                  style={{
                    filter: d.highlight ? `drop-shadow(0 0 18px ${accentColor})` : undefined,
                  }}
                />
                <text
                  x={x + barW / 2}
                  y={y - 14}
                  textAnchor="middle"
                  fill={d.highlight ? accentColor : COLORS.text}
                  fontFamily={FONTS.mono}
                  fontSize={isShort ? 24 : 22}
                  fontWeight={700}
                  opacity={p}
                >
                  {unitPrefix}
                  {d.value}
                  {unitSuffix}
                </text>
                <text
                  x={x + barW / 2}
                  y={chartH - 8}
                  textAnchor="middle"
                  fill={COLORS.textMuted}
                  fontFamily={FONTS.sans}
                  fontSize={isShort ? 22 : 20}
                >
                  {d.label}
                </text>
              </g>
            );
          })
        ) : (
          <g>
            <path
              d={pathD}
              fill="none"
              stroke={accentColor}
              strokeWidth={6}
              strokeLinecap="round"
              strokeLinejoin="round"
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={1 - lineProgress}
              style={{ filter: `drop-shadow(0 0 12px ${accentColor})` }}
            />
            {points.map((pt, i) => {
              const show = lineProgress >= i / Math.max(1, points.length - 1) - 0.05;
              return (
                <g key={pt.label} opacity={show ? 1 : 0}>
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={pt.highlight ? 11 : 7}
                    fill={pt.highlight ? accentColor : COLORS.text}
                    stroke={COLORS.bg}
                    strokeWidth={3}
                  />
                  <text
                    x={pt.x}
                    y={pt.y - 20}
                    textAnchor="middle"
                    fill={pt.highlight ? accentColor : COLORS.text}
                    fontFamily={FONTS.mono}
                    fontSize={22}
                    fontWeight={700}
                  >
                    {unitPrefix}
                    {pt.value}
                    {unitSuffix}
                  </text>
                  <text
                    x={pt.x}
                    y={chartH - 8}
                    textAnchor="middle"
                    fill={COLORS.textMuted}
                    fontFamily={FONTS.sans}
                    fontSize={20}
                  >
                    {pt.label}
                  </text>
                </g>
              );
            })}
          </g>
        )}
      </svg>
    </div>
  );
};
