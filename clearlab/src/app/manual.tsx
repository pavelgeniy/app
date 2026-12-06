import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { CloseButton } from '@/components/close-button';
import { Button, Card, Field, Muted, Screen, Title } from '@/components/ui';
import { isDay, toDay } from '@/lib/dates';
import { useT } from '@/lib/i18n';
import { computeFlag, markerKey, parseNumber } from '@/lib/markers';
import { useActivePerson, useStore } from '@/lib/store';
import { space } from '@/lib/theme';
import type { Marker } from '@/lib/types';

type Draft = { name: string; value: string; unit: string; low: string; high: string };
const empty: Draft = { name: '', value: '', unit: '', low: '', high: '' };

function toMarker(d: Draft): Marker {
  const value = parseNumber(d.value);
  const refLow = d.low.trim() ? parseNumber(d.low) : null;
  const refHigh = d.high.trim() ? parseNumber(d.high) : null;
  return {
    key: markerKey(d.name),
    name: d.name.trim(),
    value,
    valueText: d.value.trim(),
    unit: d.unit.trim(),
    refLow,
    refHigh,
    refText: '',
    flag: computeFlag(value, refLow, refHigh),
    category: 'other',
    explanation: '',
  };
}

export default function Manual() {
  const t = useT();
  const language = useStore((s) => s.language);
  const person = useActivePerson();
  const [date, setDate] = useState(toDay(new Date()));
  const [lab, setLab] = useState('');
  const [rows, setRows] = useState<Draft[]>([{ ...empty }]);

  const valid = rows.filter((r) => r.name.trim() && r.value.trim());
  const canSave = isDay(date) && valid.length > 0 && !!person;

  function update(i: number, patch: Partial<Draft>) {
    setRows(rows.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  }

  function save() {
    if (!canSave || !person) return;
    const s = useStore.getState();
    // Reuse the category of the same test from earlier scans so trends group nicely.
    const known = new Map(s.reports.flatMap((r) => r.markers).map((m) => [m.key, m.category]));
    const id = s.addReport({
      personId: person.id,
      date,
      labName: lab.trim(),
      source: 'manual',
      summary: '',
      questions: [],
      seeDoctorSoon: false,
      markers: valid.map(toMarker).map((m) => ({ ...m, category: known.get(m.key) ?? 'other' })),
      language,
    });
    router.replace({ pathname: '/report/[id]', params: { id } });
  }

  return (
    <Screen footer={<Button label={t('man.save')} onPress={save} disabled={!canSave} />}>
      <CloseButton label={t('pay.close')} />
      <Title>{t('man.title')}</Title>
      <Field label={t('man.date')} value={date} onChangeText={setDate} placeholder="2026-11-17" autoCorrect={false} />
      <Field label={t('man.lab')} value={lab} onChangeText={setLab} />
      {rows.map((r, i) => (
        <Card key={i}>
          <Field label={t('man.name')} value={r.name} onChangeText={(v) => update(i, { name: v })} placeholder={t('man.namePh')} />
          <View style={{ flexDirection: 'row', gap: space.m }}>
            <View style={{ flex: 1 }}>
              <Field label={t('man.value')} value={r.value} onChangeText={(v) => update(i, { value: v })} />
            </View>
            <View style={{ flex: 1 }}>
              <Field label={t('man.unit')} value={r.unit} onChangeText={(v) => update(i, { unit: v })} autoCapitalize="none" />
            </View>
          </View>
          <View style={{ flexDirection: 'row', gap: space.m }}>
            <View style={{ flex: 1 }}>
              <Field label={t('man.low')} value={r.low} onChangeText={(v) => update(i, { low: v })} keyboardType="decimal-pad" />
            </View>
            <View style={{ flex: 1 }}>
              <Field label={t('man.high')} value={r.high} onChangeText={(v) => update(i, { high: v })} keyboardType="decimal-pad" />
            </View>
          </View>
        </Card>
      ))}
      <Button kind="secondary" label={t('man.add')} onPress={() => setRows([...rows, { ...empty }])} />
      {valid.length > 0 ? <Muted>{t('man.added', { n: valid.length })}</Muted> : null}
    </Screen>
  );
}
