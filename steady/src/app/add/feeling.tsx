import { router } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { Button, Chip, Field, Muted, Screen, Title, styles } from '@/components/ui';
import { useStore } from '@/lib/store';
import { colors, space } from '@/lib/theme';
import type { Severity } from '@/lib/types';

const LEVELS: { v: Severity; label: string }[] = [
  { v: 0, label: 'None' },
  { v: 1, label: 'Mild' },
  { v: 2, label: 'Moderate' },
  { v: 3, label: 'Severe' },
];

function Scale({ title, value, onChange }: { title: string; value: Severity; onChange: (v: Severity) => void }) {
  return (
    <View style={{ gap: space.s }}>
      <Text style={{ fontSize: 16, fontWeight: '600', color: colors.ink }}>{title}</Text>
      <View style={styles.wrap}>
        {LEVELS.map((l) => (
          <Chip key={l.v} label={l.label} selected={value === l.v} onPress={() => onChange(l.v)} />
        ))}
      </View>
    </View>
  );
}

export default function AddFeeling() {
  const addFeeling = useStore((s) => s.addFeeling);
  const [nausea, setNausea] = useState<Severity>(0);
  const [constipation, setConstipation] = useState<Severity>(0);
  const [fatigue, setFatigue] = useState<Severity>(0);
  const [appetite, setAppetite] = useState<'Low' | 'Normal' | 'High'>('Normal');
  const [note, setNote] = useState('');

  function save() {
    addFeeling({ at: new Date().toISOString(), nausea, constipation, fatigue, appetite, note: note.trim() });
    router.back();
  }

  const severe = nausea === 3 || constipation === 3 || fatigue === 3;

  return (
    <Screen footer={<Button label="Save" onPress={save} />}>
      <Title>How are you feeling?</Title>
      <Scale title="Nausea" value={nausea} onChange={setNausea} />
      <Scale title="Constipation" value={constipation} onChange={setConstipation} />
      <Scale title="Fatigue" value={fatigue} onChange={setFatigue} />
      <View style={{ gap: space.s }}>
        <Text style={{ fontSize: 16, fontWeight: '600', color: colors.ink }}>Appetite</Text>
        <View style={styles.wrap}>
          {(['Low', 'Normal', 'High'] as const).map((a) => (
            <Chip key={a} label={a} selected={appetite === a} onPress={() => setAppetite(a)} />
          ))}
        </View>
      </View>
      <Field label="Note (optional)" value={note} onChangeText={setNote} multiline />
      {severe ? (
        <Muted style={{ color: colors.warn }}>
          Severe symptoms? Contact your healthcare provider. If you have severe stomach pain, call 911.
        </Muted>
      ) : null}
    </Screen>
  );
}
