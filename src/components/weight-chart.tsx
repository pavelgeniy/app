import { View } from 'react-native';
import Svg, { Circle, Line, Polyline, Text as SvgText } from 'react-native-svg';

import { formatShort } from '@/lib/dates';
import { colors } from '@/lib/theme';
import type { ShotEntry, WeightEntry } from '@/lib/types';

type Props = { weights: WeightEntry[]; shots: ShotEntry[]; width: number; height?: number };

/** Weight line with dashed markers where the dose changed. */
export function WeightChart({ weights, shots, width, height = 180 }: Props) {
  const pts = [...weights].sort((a, b) => a.at.localeCompare(b.at));
  if (pts.length < 2) return <View style={{ height }} />;

  const padL = 34, padR = 10, padT = 14, padB = 22;
  const t0 = new Date(pts[0].at).getTime();
  const t1 = new Date(pts[pts.length - 1].at).getTime();
  const lbs = pts.map((p) => p.lb);
  const lo = Math.floor(Math.min(...lbs) - 2);
  const hi = Math.ceil(Math.max(...lbs) + 2);
  const x = (t: number) => padL + ((t - t0) / Math.max(1, t1 - t0)) * (width - padL - padR);
  const y = (lb: number) => padT + ((hi - lb) / Math.max(1, hi - lo)) * (height - padT - padB);

  const sortedShots = [...shots].sort((a, b) => a.at.localeCompare(b.at));
  const doseChanges = sortedShots.filter((s, i) => i > 0 && s.doseMg !== sortedShots[i - 1].doseMg && new Date(s.at).getTime() >= t0);
  const ticks = [hi, Math.round((hi + lo) / 2), lo];
  const lastPt = pts[pts.length - 1];

  return (
    <Svg width={width} height={height} accessibilityLabel={`Weight from ${pts[0].lb} to ${lastPt.lb} pounds`}>
      {ticks.map((t) => (
        <Line key={`g${t}`} x1={padL} x2={width - padR} y1={y(t)} y2={y(t)} stroke={colors.line} />
      ))}
      {ticks.map((t) => (
        <SvgText key={`l${t}`} x={0} y={y(t) + 4} fontSize={11} fill={colors.muted}>{t}</SvgText>
      ))}
      {doseChanges.map((s) => (
        <Line key={s.id} x1={x(new Date(s.at).getTime())} x2={x(new Date(s.at).getTime())} y1={padT} y2={height - padB} stroke={colors.water} strokeDasharray="4 4" />
      ))}
      {doseChanges.map((s) => (
        <SvgText key={`t${s.id}`} x={x(new Date(s.at).getTime()) + 4} y={padT + 10} fontSize={11} fontWeight="600" fill={colors.water}>{`${s.doseMg} mg`}</SvgText>
      ))}
      <Polyline
        points={pts.map((p) => `${x(new Date(p.at).getTime())},${y(p.lb)}`).join(' ')}
        fill="none"
        stroke={colors.accent}
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Circle cx={x(t1)} cy={y(lastPt.lb)} r={5} fill={colors.accent} />
      <SvgText x={padL} y={height - 4} fontSize={11} fill={colors.muted}>{formatShort(new Date(t0))}</SvgText>
      <SvgText x={width - padR} y={height - 4} fontSize={11} fill={colors.muted} textAnchor="end">{formatShort(new Date(t1))}</SvgText>
    </Svg>
  );
}
