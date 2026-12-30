import { useState } from 'react';
import { Text, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  Line,
  LinearGradient,
  Path,
  Rect,
  Stop,
  Text as SvgText,
} from 'react-native-svg';

import { getPalette } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export type LinePoint = {
  xRatio: number;
  yRatio: number;
};

const SVG_HEIGHT = 128;
const PLOT_TOP = 24;
const PLOT_BOTTOM = 104;
const PLOT_HEIGHT = PLOT_BOTTOM - PLOT_TOP;

function buildSmoothPath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

/**
 * Vector SVG spending trend chart powered by react-native-svg (bundled in Expo Go).
 * Renders smooth cubic bezier curves, vertical sky-blue gradient fill, dashed comparison
 * curve, and a horizontal dashed budget reference line matching Origin / Figma 03 · Tab Saldo.
 */
export function SpendingLineChart({
  current,
  previous,
  budgetLabel,
  budgetYRatio = 1,
  emptyLabel,
  xLabels,
}: {
  current: LinePoint[];
  previous: LinePoint[];
  budgetLabel: string;
  budgetYRatio?: number;
  emptyLabel?: string;
  xLabels: string[];
}) {
  const c = getPalette(useColorScheme());
  const [width, setWidth] = useState(320);
  const padX = 6;
  const innerW = Math.max(10, width - padX * 2);

  const mapPoints = (pts: LinePoint[]) =>
    pts.map((pt) => ({
      x: padX + pt.xRatio * innerW,
      y: PLOT_BOTTOM - pt.yRatio * PLOT_HEIGHT,
    }));

  const curPts = mapPoints(current);
  const prevPts = mapPoints(previous);
  const curLine = buildSmoothPath(curPts);
  const prevLine = buildSmoothPath(prevPts);
  const areaPath =
    curPts.length > 1
      ? `${curLine} L ${curPts[curPts.length - 1].x.toFixed(1)} ${PLOT_BOTTOM} L ${curPts[0].x.toFixed(1)} ${PLOT_BOTTOM} Z`
      : '';
  const lastPt = curPts[curPts.length - 1] ?? null;
  const budgetY = PLOT_BOTTOM - Math.min(1, Math.max(0, budgetYRatio)) * PLOT_HEIGHT;
  const showBudgetLine = budgetYRatio > 0;
  const badgeW = Math.min(innerW - 12, Math.max(104, budgetLabel.length * 6.4 + 16));

  return (
    <View
      onLayout={(e) => {
        const w = e.nativeEvent.layout.width;
        if (w > 0 && Math.abs(w - width) > 1) setWidth(w);
      }}
      style={{ width: '100%' }}>
      <Svg width={width} height={SVG_HEIGHT}>
        <Defs>
          <LinearGradient id="skyAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor={c.brandBright} stopOpacity="0.28" />
            <Stop offset="100%" stopColor={c.brandBright} stopOpacity="0.01" />
          </LinearGradient>
        </Defs>

        {/* Horizontal dashed budget reference line */}
        {showBudgetLine ? (
          <Line
            x1={padX}
            y1={budgetY}
            x2={width - padX}
            y2={budgetY}
            stroke={c.textMuted}
            strokeOpacity="0.45"
            strokeWidth="1.2"
            strokeDasharray="4 4"
          />
        ) : null}

        {/* Baseline */}
        <Line
          x1={padX}
          y1={PLOT_BOTTOM}
          x2={width - padX}
          y2={PLOT_BOTTOM}
          stroke={c.hairline}
          strokeWidth="1"
        />

        {/* Previous period dashed gray comparison curve */}
        {prevLine ? (
          <Path
            d={prevLine}
            fill="none"
            stroke={c.textMuted}
            strokeOpacity="0.7"
            strokeWidth="1.5"
            strokeDasharray="4 4"
            strokeLinecap="round"
          />
        ) : null}

        {/* Soft vertical gradient area under current spending curve */}
        {areaPath ? <Path d={areaPath} fill="url(#skyAreaGrad)" /> : null}

        {/* Current spending smooth sky-blue line */}
        {curLine ? (
          <Path
            d={curLine}
            fill="none"
            stroke={c.brand}
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : null}

        {/* Endpoint indicator */}
        {lastPt ? (
          <Circle
            cx={lastPt.x}
            cy={lastPt.y}
            r="5.5"
            fill={c.brand}
            stroke={c.surface}
            strokeWidth="2.2"
          />
        ) : null}

        {/* Empty state hint centered inside plot area */}
        {emptyLabel ? (
          <SvgText
            x={width / 2}
            y={(PLOT_TOP + PLOT_BOTTOM) / 2 + 4}
            textAnchor="middle"
            fontSize="11"
            fill={c.textMuted}>
            {emptyLabel}
          </SvgText>
        ) : null}

        {/* Budget pill badge anchored on the dashed cap line */}
        {showBudgetLine ? (
          <>
            <Rect
              x={padX}
              y={Math.max(2, budgetY - 11)}
              width={badgeW}
              height={22}
              rx={6}
              fill={c.subtle}
            />
            <SvgText
              x={padX + 8}
              y={Math.max(2, budgetY - 11) + 14.5}
              fontSize="10.5"
              fontWeight="500"
              fill={c.textSecondary}>
              {budgetLabel}
            </SvgText>
          </>
        ) : null}
      </Svg>

      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          paddingHorizontal: padX,
          marginTop: -12,
        }}>
        {xLabels.map((lbl) => (
          <Text
            key={lbl}
            style={{
              fontSize: 10,
              color: c.textMuted,
              fontVariant: ['tabular-nums'],
            }}>
            {lbl}
          </Text>
        ))}
      </View>
    </View>
  );
}
