import { router } from 'expo-router';
import { useState } from 'react';

import { Button, Field, Muted, Screen, Title } from '@/components/ui';
import { latestWeight } from '@/lib/selectors';
import { useStore } from '@/lib/store';

export default function AddWeight() {
  const { weights, addWeight } = useStore();
  const last = latestWeight(weights);
  const [value, setValue] = useState('');
  const lb = parseFloat(value.replace(',', '.'));
  const valid = Number.isFinite(lb) && lb > 50 && lb < 800;

  function save() {
    addWeight({ at: new Date().toISOString(), lb: Math.round(lb * 10) / 10 });
    router.back();
  }

  return (
    <Screen footer={<Button label="Save weight" onPress={save} disabled={!valid} />}>
      <Title>Log weight</Title>
      {last ? <Muted>Last: {last.lb} lb</Muted> : null}
      <Field label="Weight, lb" value={value} onChangeText={setValue} keyboardType="decimal-pad" autoFocus placeholder="e.g. 198.4" />
      <Muted>Tip: weigh yourself at the same time of day, before breakfast.</Muted>
    </Screen>
  );
}
