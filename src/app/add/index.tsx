import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { Muted, Screen, Title } from '@/components/ui';
import { requirePremium } from '@/lib/premium';
import { useStore } from '@/lib/store';
import { colors, space } from '@/lib/theme';

export default function AddMenu() {
  const addWater = useStore((s) => s.addWater);
  const options: { label: string; hint: string; onPress: () => void }[] = [
    { label: 'Dose', hint: 'Log your shot and site', onPress: () => router.replace('/add/shot') },
    { label: 'Meal from photo', hint: 'Protein in seconds', onPress: () => requirePremium(() => router.replace('/add/food')) },
    { label: 'Weight', hint: 'Step on the scale', onPress: () => router.replace('/add/weight') },
    {
      label: 'Water +8 oz',
      hint: 'One glass',
      onPress: () =>
        requirePremium(() => {
          addWater({ at: new Date().toISOString(), oz: 8 });
          router.back();
        }),
    },
    { label: 'How I feel', hint: 'Side effects and appetite', onPress: () => requirePremium(() => router.replace('/add/feeling')) },
  ];

  return (
    <Screen>
      <Title>Add</Title>
      <View style={{ gap: space.s }}>
        {options.map((o) => (
          <Pressable
            key={o.label}
            accessibilityRole="button"
            onPress={o.onPress}
            style={({ pressed }) => ({
              minHeight: 64,
              borderRadius: 16,
              backgroundColor: colors.card,
              padding: space.l,
              justifyContent: 'center',
              opacity: pressed ? 0.85 : 1,
            })}>
            <Text style={{ fontSize: 17, fontWeight: '600', color: colors.ink }}>{o.label}</Text>
            <Muted>{o.hint}</Muted>
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}
