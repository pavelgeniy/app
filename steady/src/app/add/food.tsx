import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, Text, TextInput, View } from 'react-native';

import { Button, Card, Muted, Screen, Title } from '@/components/ui';
import { FoodApiError, estimateMeal } from '@/lib/food';
import { todayProtein } from '@/lib/selectors';
import { useStore } from '@/lib/store';
import { colors, space } from '@/lib/theme';
import type { FoodItem } from '@/lib/types';

export default function AddFood() {
  const { profile, meals, addMeal, aiConsent, setAiConsent } = useStore();
  const [photo, setPhoto] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState('');
  const [items, setItems] = useState<FoodItem[]>([]);
  const [note, setNote] = useState('');

  /** Apple (5.1.2) and GDPR: ask once before any photo leaves the phone for AI analysis. */
  function askConsent(): Promise<boolean> {
    if (aiConsent) return Promise.resolve(true);
    return new Promise((resolve) => {
      Alert.alert(
        'Send photo for AI estimate?',
        'To estimate protein and calories, your meal photo is sent to our server and analyzed by an AI model (Anthropic Claude). The photo is not stored and is not linked to you. Your other data stays on this phone.',
        [
          { text: 'Not now', style: 'cancel', onPress: () => resolve(false) },
          {
            text: 'Allow',
            onPress: () => {
              setAiConsent(true);
              resolve(true);
            },
          },
        ],
      );
    });
  }

  async function pick(source: 'camera' | 'library') {
    if (!(await askConsent())) return;
    if (source === 'camera') {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) {
        Alert.alert('Camera access needed', 'Allow camera access in Settings to snap your meals.');
        return;
      }
    }
    const opts: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 1 };
    const res = source === 'camera' ? await ImagePicker.launchCameraAsync(opts) : await ImagePicker.launchImageLibraryAsync(opts);
    if (res.canceled || !res.assets[0]) return;
    const uri = res.assets[0].uri;
    setPhoto(uri);
    setBusy(true);
    try {
      const est = await estimateMeal(uri);
      setName(est.mealName);
      setItems(est.items);
      setNote(est.note);
    } catch (e) {
      Alert.alert('Could not estimate', e instanceof FoodApiError ? e.message : 'Please try again.');
    } finally {
      setBusy(false);
    }
  }

  const protein = items.reduce((a, i) => a + i.proteinG, 0);
  const kcal = items.reduce((a, i) => a + i.kcal, 0);
  const after = todayProtein(meals) + protein;

  function update(i: number, patch: Partial<FoodItem>) {
    setItems(items.map((it, j) => (j === i ? { ...it, ...patch } : it)));
  }

  function save() {
    addMeal({ at: new Date().toISOString(), name: name || 'Meal', items, proteinG: protein, kcal });
    router.back();
  }

  return (
    <Screen footer={items.length ? <Button label="Add to today" onPress={save} /> : undefined}>
      <Title>Meal</Title>
      {photo ? (
        <Image source={{ uri: photo }} style={{ height: 220, borderRadius: 20 }} contentFit="cover" accessibilityLabel="Meal photo" />
      ) : (
        <View style={{ gap: space.s }}>
          <Button label="Take a photo" onPress={() => pick('camera')} />
          <Button kind="secondary" label="Choose from library" onPress={() => pick('library')} />
        </View>
      )}

      {busy ? (
        <View style={{ flexDirection: 'row', gap: space.m, alignItems: 'center' }}>
          <ActivityIndicator color={colors.accent} />
          <Muted>Estimating protein…</Muted>
        </View>
      ) : null}

      {items.length ? (
        <>
          <Muted style={{ color: colors.accent, fontWeight: '600' }}>Estimated by AI · edit any number</Muted>
          <Card style={{ gap: 0, paddingVertical: space.s }}>
            {items.map((it, i) => (
              <View key={`${it.name}-${i}`} style={{ flexDirection: 'row', alignItems: 'center', minHeight: 56, borderBottomWidth: 1, borderBottomColor: colors.line, gap: space.m }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 16, fontWeight: '600', color: colors.ink }}>{it.name}</Text>
                  <Muted>{it.portion}</Muted>
                </View>
                <TextInput
                  accessibilityLabel={`${it.name} protein grams`}
                  value={String(it.proteinG)}
                  onChangeText={(t) => update(i, { proteinG: parseInt(t, 10) || 0 })}
                  keyboardType="number-pad"
                  style={{ minWidth: 52, minHeight: 44, textAlign: 'right', fontSize: 16, fontWeight: '700', color: colors.accent }}
                />
                <Text style={{ color: colors.accent, fontWeight: '700' }}>g</Text>
              </View>
            ))}
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', minHeight: 52, alignItems: 'center' }}>
              <Text style={{ fontSize: 16, fontWeight: '700', color: colors.ink }}>Total</Text>
              <Text style={{ fontSize: 16, fontWeight: '700', color: colors.ink }}>
                {protein} g protein · {kcal} kcal
              </Text>
            </View>
          </Card>
          {note ? <Muted>{note}</Muted> : null}
          {profile ? (
            <View style={{ backgroundColor: colors.accentSoft, borderRadius: 16, padding: space.l }}>
              <Text style={{ color: colors.accentInk, fontSize: 14, lineHeight: 21 }}>
                After this meal: {after} of {profile.proteinGoalG} g protein today.
              </Text>
            </View>
          ) : null}
        </>
      ) : null}
    </Screen>
  );
}
