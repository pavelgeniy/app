import { View } from 'react-native';
import Svg, { Circle, Line, Polyline, Rect, Text as SvgText } from 'react-native-svg';

import { formatShort } from '@/lib/dates';
import type { Series } from '@/lib/markers';
import { colors, flagColors } from '@/lib/theme';

type Props = { series: Series; width: number; height?: number; locale: string; compact?: boolean };

/** Values over time, with the latest reference range drawn as a green band. */
export function TrendChart({ series, width, height = 200, locale, compact }: Props) {
  const pts = series.points.filter((p) => p.value !== null);
  if (pts.length === 0 || width <= 0) return <View style={{ height }} />;

  const last = pts[pts.length - 1].marker;
  const lo0 = last.refLow;
  const hi0 = last.refHigh;
  const vals = pts.map((p) => p.value!);
  const all = [...vals, ...(lo0 !== null ? [lo0] : []), ...(hi0 !== null ? [hi0] : [])];
  let lo = Math.min(...all);
  let hi = Math.max(...all);
  const pad = (hi - lo || Math.abs(hi) || 1) * 0.15;
  lo -= pad;
  hi += pad;

  const padL = compact ? 2 : 40, padR = compact ? 6 : 12, padT = compact ? 6 : 14, padB = compact ? 6 : 24;
  const t0 = new Date(pts[0].date).getTime();
  const t1 = new Date(pts[pts.length - 1].date).getTime();
  const x = (d: string) => (pts.length === 1 ? (padL + width - padR) / 2 : padL + ((new Date(d).getTime() - t0) / Math.max(1, t1 - t0)) * (width - padL - padR));
  const y = (v: number) => padT + ((hi - v) / (hi - lo)) * (height - padT - padB);
  const fmt = (v: number) => (Math.abs(v) >= 100 ? Math.round(v).toString() : Number(v.toPrecision(3)).toString());

  const bandTop = hi0 !== null ? y(hi0) : padT;
  const bandBottom = lo0 !== null ? y(lo0) : height - padB;
  const hasBand = lo0 !== null || hi0 !== null;

  return (
    <Svg width={width} height={height} accessibilityLabel={`${series.name}: ${pts.map((p) => p.valueText).join(', ')}`}>
      {hasBand ? <Rect x={padL} y={bandTop} width={width - padL - padR} height={Math.max(0, bandBottom - bandTop)} fill={colors.goodSoft} /> : null}
      {!compact && hi0 !== null ? <SvgText x={0} y={y(hi0) + 4} fontSize={11} fill={colors.muted}>{fmt(hi0)}</SvgText> : null}
      {!compact && lo0 !== null ? <SvgText x={0} y={y(lo0) + 4} fontSize={11} fill={colors.muted}>{fmt(lo0)}</SvgText> : null}
      {!compact ? <Line x1={padL} x2={width - padR} y1={height - padB} y2={height - padB} stroke={colors.line} /> : null}
      {pts.length > 1 ? (
        <Polyline
          points={pts.map((p) => `${x(p.date)},${y(p.value!)}`).join(' ')}
          fill="none"
          stroke={colors.accent}
          strokeWidth={compact ? 2 : 3}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : null}
      {pts.map((p, i) => (
        <Circle key={i} cx={x(p.date)} cy={y(p.value!)} r={compact ? 3 : 5} fill={flagColors[p.flag].fg} stroke={colors.white} strokeWidth={compact ? 1 : 2} />
      ))}
      {!compact
        ? pts.map((p, i) =>
            i === pts.length - 1 || pts.length <= 4 || i === 0 ? (
              <SvgText key={`t${i}`} x={x(p.date)} y={height - 6} fontSize={11} fill={colors.muted} textAnchor={i === 0 && pts.length > 1 ? 'start' : i === pts.length - 1 && pts.length > 1 ? 'end' : 'middle'}>
                {formatShort(p.date, locale)}
              </SvgText>
            ) : null,
          )
        : null}
    </Svg>
  );
}
