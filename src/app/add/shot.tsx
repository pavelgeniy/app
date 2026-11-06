import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Button, Chip, Field, Muted, Screen, Title, styles } from '@/components/ui';
import { suggestedSite } from '@/lib/plan';
import { useStore } from '@/lib/store';
import { SITES, type InjectionSite } from '@/lib/types';

export default function AddShot() {
  const { profile, shots, addShot, updateProfile } = useStore();
  const [site, setSite] = useState<InjectionSite>(suggestedSite(shots));
  const [dose, setDose] = useState(String(profile?.doseMg ?? ''));
  const [note, setNote] = useState('');
  if (!profile) return null;

  function save() {
    const d = parseFloat(dose.replace(',', '.'));
    const doseMg = Number.isFinite(d) && d > 0 ? d : profile!.doseMg;
    addShot({ at: new Date().toISOString(), medication: profile!.medication, doseMg, site, note: note.trim() });
    if (doseMg !== profile!.doseMg) updateProfile({ doseMg });
    router.back();
  }

  return (
    <Screen footer={<Button label="Save dose" onPress={save} />}>
      <Title>Log dose</Title>
      <Muted>{profile.medication}</Muted>
      <Field label="Dose, mg (as prescribed)" value={dose} onChangeText={setDose} keyboardType="decimal-pad" />
      <Muted>Injection site · suggested: {suggestedSite(shots).toLowerCase()}</Muted>
      <View style={styles.wrap}>
        {SITES.map((s) => (
          <Chip key={s} label={s} selected={site === s} onPress={() => setSite(s)} />
        ))}
      </View>
      <Field label="Note (optional)" value={note} onChangeText={setNote} placeholder="e.g. new pen" />
    </Screen>
  );
}
