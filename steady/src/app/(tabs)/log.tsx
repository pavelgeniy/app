import { Alert, Pressable, Text, View } from 'react-native';

import { Card, Muted, Screen, Title } from '@/components/ui';
import { formatDay, formatTime } from '@/lib/dates';
import { useStore } from '@/lib/store';
import { colors, space } from '@/lib/theme';

type Item = { id: string; at: string; kind: 'shots' | 'weights' | 'meals' | 'water' | 'feelings'; title: string; detail: string };

const SEVERITY = ['none', 'mild', 'moderate', 'severe'];

export default function Log() {
  const { shots, weights, meals, water, feelings, removeEntry } = useStore();

  const items: Item[] = [
    ...shots.map((s) => ({ id: s.id, at: s.at, kind: 'shots' as const, title: `${s.medication} ${s.doseMg} mg`, detail: s.site })),
    ...weights.map((w) => ({ id: w.id, at: w.at, kind: 'weights' as const, title: `${w.lb} lb`, detail: 'Weight' })),
    ...meals.map((m) => ({ id: m.id, at: m.at, kind: 'meals' as const, title: m.name, detail: `${m.proteinG} g protein · ${m.kcal} kcal` })),
    ...water.map((w) => ({ id: w.id, at: w.at, kind: 'water' as const, title: `${w.oz} fl oz water`, detail: 'Water' })),
    ...feelings.map((f) => ({
      id: f.id,
      at: f.at,
      kind: 'feelings' as const,
      title: 'Check-in',
      detail: `Nausea ${SEVERITY[f.nausea]}, constipation ${SEVERITY[f.constipation]}, fatigue ${SEVERITY[f.fatigue]}${f.note ? ` · ${f.note}` : ''}`,
    })),
  ].sort((a, b) => b.at.localeCompare(a.at));

  const groups = new Map<string, Item[]>();
  for (const it of items) {
    const k = new Date(it.at).toDateString();
    groups.set(k, [...(groups.get(k) ?? []), it]);
  }

  function confirmDelete(it: Item) {
    Alert.alert('Delete entry?', it.title, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => removeEntry(it.kind, it.id) },
    ]);
  }

  return (
    <Screen>
      <Title>Log</Title>
      {items.length === 0 ? <Muted>Nothing logged yet. Tap + to add your first entry.</Muted> : null}
      {[...groups.entries()].map(([day, list]) => (
        <View key={day} style={{ gap: space.s }}>
          <Muted>{formatDay(new Date(day))}</Muted>
          <Card style={{ paddingVertical: space.s }}>
            {list.map((it) => (
              <Pressable
                key={it.id}
                accessibilityRole="button"
                accessibilityHint="Long press to delete"
                onLongPress={() => confirmDelete(it)}
                style={{ minHeight: 52, justifyContent: 'center', borderBottomWidth: 1, borderBottomColor: colors.line, paddingVertical: space.s }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: space.m }}>
                  <Text style={{ fontSize: 16, fontWeight: '600', color: colors.ink, flex: 1 }}>{it.title}</Text>
                  <Muted>{formatTime(new Date(it.at))}</Muted>
                </View>
                <Muted>{it.detail}</Muted>
              </Pressable>
            ))}
          </Card>
        </View>
      ))}
    </Screen>
  );
}
