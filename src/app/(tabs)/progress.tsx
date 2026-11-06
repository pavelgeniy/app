import { useState } from 'react';
import { Alert, Text, View, useWindowDimensions } from 'react-native';

import { Button, Card, Chip, Muted, Screen, Title, styles } from '@/components/ui';
import { WeightChart } from '@/components/weight-chart';
import { DAY_MS } from '@/lib/dates';
import { bmi } from '@/lib/plan';
import { requirePremium } from '@/lib/premium';
import { shareReport } from '@/lib/report';
import { latestWeight, proteinStreak } from '@/lib/selectors';
import { useStore } from '@/lib/store';
import { colors, space } from '@/lib/theme';

const RANGES = [
  { id: 30, label: '30 days' },
  { id: 90, label: '90 days' },
  { id: 0, label: 'All' },
];

export default function Progress() {
  const { profile, shots, weights, meals, feelings } = useStore();
  const [range, setRange] = useState(90);
  const [now] = useState(() => Date.now());
  const { width } = useWindowDimensions();
  if (!profile) return null;

  const since = range ? new Date(now - range * DAY_MS).toISOString() : '';
  const shown = weights.filter((w) => w.at >= since);
  const current = latestWeight(weights)?.lb ?? profile.startWeightLb;
  const lost = Math.round((profile.startWeightLb - current) * 10) / 10;
  const toGoal = Math.max(0, Math.round((current - profile.goalWeightLb) * 10) / 10);

  async function report() {
    try {
      await shareReport({ profile: profile!, shots, weights, meals, feelings }, range || 365);
    } catch (e) {
      console.warn(e);
      Alert.alert('Could not create the report', 'Please try again.');
    }
  }

  return (
    <Screen>
      <Title>Progress</Title>
      <View style={styles.wrap}>
        {RANGES.map((r) => (
          <Chip key={r.id} label={r.label} selected={range === r.id} onPress={() => setRange(r.id)} />
        ))}
      </View>

      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Muted>Weight, lb</Muted>
          <Text style={{ fontSize: 14, fontWeight: '600', color: colors.accent }}>{lost > 0 ? `−${lost} lb` : ''}</Text>
        </View>
        {shown.length >= 2 ? (
          <WeightChart weights={shown} shots={shots} width={width - 2 * space.xl - 2 * space.l} />
        ) : (
          <Muted>Log your weight a few times to see the trend.</Muted>
        )}
      </Card>

      <View style={{ flexDirection: 'row', gap: space.s }}>
        <Stat value={`${current}`} label="current, lb" />
        <Stat value={`${toGoal}`} label="lb to goal" />
        <Stat value={`${bmi(current, profile.heightIn) || '—'}`} label="BMI" />
      </View>
      <View style={{ flexDirection: 'row', gap: space.s }}>
        <Stat value={`${shots.length}`} label="doses logged" />
        <Stat value={`${proteinStreak(meals, profile.proteinGoalG)} days`} label="protein streak" />
      </View>

      <Button label="Doctor report (PDF)" onPress={() => requirePremium(report)} />
    </Screen>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <Card style={{ flex: 1, padding: space.m, gap: 4 }}>
      <Text style={{ fontSize: 20, fontWeight: '700', color: colors.ink }}>{value}</Text>
      <Muted style={{ fontSize: 12 }}>{label}</Muted>
    </Card>
  );
}
