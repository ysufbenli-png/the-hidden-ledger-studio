import React, { useMemo } from 'react';
import { geoNaturalEarth1, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import type { FeatureCollection, Geometry } from 'geojson';
import worldAtlas from 'world-atlas/countries-110m.json';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { ACCENT_MAP, COLORS, FONTS, SPRINGS } from '../theme/tokens';
import type { Scene } from '../schemas/storyboard';

type MapProps = Extract<Scene, { type: 'world-map' }> & { isShort: boolean };

export const AnimatedWorldMap: React.FC<MapProps> = ({
  title,
  subtitle,
  highlightCountries,
  marker,
  accent = 'blue',
  isShort,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const color = ACCENT_MAP[accent].hex;
  const enter = spring({ frame, fps, config: SPRINGS.crisp });

  const width = isShort ? 920 : 1220;
  const height = isShort ? 500 : 540;

  const { countries, pathGenerator, projectedMarker } = useMemo(() => {
    const topo = worldAtlas as unknown as Topology<{
      countries: GeometryCollection;
    }>;
    const fc = feature(topo, topo.objects.countries) as FeatureCollection<Geometry>;
    const projection = geoNaturalEarth1().fitSize([width, height], fc);
    const pg = geoPath(projection);
    const pm = marker ? projection([marker.lon, marker.lat]) : null;
    return { countries: fc.features, pathGenerator: pg, projectedMarker: pm };
  }, [width, height, marker]);

  const pulse = interpolate(frame % 45, [0, 45], [1, 2.6]);
  const pulseOpacity = interpolate(frame % 45, [0, 45], [0.85, 0]);
  const highlightSet = useMemo(
    () => new Set(highlightCountries.map((c) => c.padStart(3, '0'))),
    [highlightCountries]
  );

  return (
    <div
      style={{
        width: '100%',
        maxWidth: isShort ? 940 : 1260,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 20,
        opacity: enter,
        transform: `translateY(${(1 - enter) * 28}px)`,
      }}
    >
      <div style={{ textAlign: 'center' }}>
        <div
          style={{
            fontFamily: FONTS.serif,
            fontSize: isShort ? 48 : 50,
            fontWeight: 700,
            color: COLORS.text,
          }}
        >
          {title}
        </div>
        {subtitle && (
          <div
            style={{
              marginTop: 8,
              fontFamily: FONTS.sans,
              fontSize: isShort ? 26 : 24,
              color: COLORS.textMuted,
            }}
          >
            {subtitle}
          </div>
        )}
      </div>

      <div
        style={{
          width: '100%',
          borderRadius: 24,
          backgroundColor: 'rgba(17,24,39,0.78)',
          border: `1.5px solid ${COLORS.border}`,
          padding: 18,
          boxShadow: '0 24px 80px rgba(0,0,0,0.5)',
        }}
      >
        <svg width="100%" viewBox={`0 0 ${width} ${height}`}>
          {countries.map((c, idx) => {
            const idStr = String(c.id ?? '').padStart(3, '0');
            const isHighlighted = highlightSet.has(idStr);
            return (
              <path
                key={c.id ?? idx}
                d={pathGenerator(c) ?? ''}
                fill={isHighlighted ? color : '#1E293B'}
                fillOpacity={isHighlighted ? 0.88 : 0.72}
                stroke={isHighlighted ? COLORS.text : '#0F172A'}
                strokeWidth={isHighlighted ? 1.4 : 0.6}
                style={{
                  filter: isHighlighted ? `drop-shadow(0 0 12px ${color})` : undefined,
                }}
              />
            );
          })}

          {projectedMarker && marker && (
            <g>
              <circle
                cx={projectedMarker[0]}
                cy={projectedMarker[1]}
                r={14 * pulse}
                fill="none"
                stroke={COLORS.gold}
                strokeWidth={3}
                opacity={pulseOpacity}
              />
              <circle
                cx={projectedMarker[0]}
                cy={projectedMarker[1]}
                r={9}
                fill={COLORS.gold}
                stroke={COLORS.bg}
                strokeWidth={3}
              />
              <rect
                x={projectedMarker[0] + 16}
                y={projectedMarker[1] - 24}
                width={Math.max(120, marker.label.length * 14 + 28)}
                height={40}
                rx={8}
                fill="rgba(6,9,17,0.92)"
                stroke={COLORS.gold}
                strokeWidth={1.5}
              />
              <text
                x={projectedMarker[0] + 30}
                y={projectedMarker[1] + 3}
                fill={COLORS.text}
                fontFamily={FONTS.mono}
                fontSize={19}
                fontWeight={700}
              >
                {marker.label}
              </text>
            </g>
          )}
        </svg>
      </div>
    </div>
  );
};
