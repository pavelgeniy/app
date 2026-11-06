import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { Card, Muted, Ring, Screen, Title } from '@/components/ui';
import { formatDay, greeting } from '@/lib/dates';
import { nextShotDate, nextShotLabel, suggestedSite } from '@/lib/plan';
import { requirePremium } from '@/lib/premium';
import { latestWeight, todayProtein, todayWater } from '@/lib/selectors';
import { useStore } from '@/lib/store';
import { colors, space } from '@/lib/theme';

export default function Today() {
  const { profile, shots, weights, meals, water, addWater } = useStore();
  if (!profile) return null;

  const due = nextShotDate(profile, shots);
  const protein = todayProtein(meals);
  const waterOz = todayWater(water);
  const current = latestWeight(weights)?.lb ?? profile.startWeightLb;
  const lost = Math.round((profile.startWeightLb - current) * 10) / 10;

  return (
    <Screen>
      <View style={{ gap: 4 }}>
        <Muted>{formatDay(new Date())}</Muted>
        <Title>{profile.name ? `${greeting()}, ${profile.name}` : greeting()}</Title>
      </View>

      <View style={{ backgroundColor: colors.accent, borderRadius: 20, padding: space.xl, flexDirection: 'row', alignItems: 'center', gap: space.m }}>
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={{ color: '#CFEDE0', fontSize: 14 }}>
            Next dose · {profile.medication} {profile.doseMg} mg
          </Text>
          <Text style={{ color: colors.white, fontSize: 26, fontWeight: '700' }}>{nextShotLabel(due)}</Text>
          <Text style={{ color: '#CFEDE0', fontSize: 14 }}>Suggested site: {suggestedSite(shots).toLowerCase()}</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/add/shot')}
          style={{ minHeight: 44, paddingHorizontal: space.l, borderRadius: 12, backgroundColor: colors.white, justifyContent: 'center' }}>
          <Text style={{ color: colors.accent, fontSize: 15, fontWeight: '600' }}>Log dose</Text>
        </Pressable>
      </View>

      <View style={{ flexDirection: 'row', gap: space.m }}>
        <Pressable accessibilityRole="button" style={{ flex: 1 }} onPress={() => requirePremium(() => router.push('/add/food'))}>
          <Card style={{ alignItems: 'center' }}>
            <Ring value={protein} goal={profile.proteinGoalG} color={colors.accent} track={colors.accentSoft} label={`Protein ${protein} of ${profile.proteinGoalG} grams`} />
            <Text style={{ fontSize: 20, fontWeight: '700', color: colors.ink }}>
              {protein} / {profile.proteinGoalG} g
            </Text>
            <Muted>Protein · tap to add meal</Muted>
          </Card>
        </Pressable>
        <Pressable accessibilityRole="button" style={{ flex: 1 }} onPress={() => requirePremium(() => addWater({ at: new Date().toISOString(), oz: 8 }))}>
          <Card style={{ alignItems: 'center' }}>
            <Ring value={waterOz} goal={profile.waterGoalOz} color={colors.water} track={colors.waterSoft} label={`Water ${waterOz} of ${profile.waterGoalOz} ounces`} />
            <Text style={{ fontSize: 20, fontWeight: '700', color: colors.ink }}>
              {waterOz} / {profile.waterGoalOz} oz
            </Text>
            <Muted>Water · tap for +8 oz</Muted>
          </Card>
        </Pressable>
      </View>

      <Pressable accessibilityRole="button" onPress={() => router.push('/add/weight')}>
        <Card style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View style={{ gap: 4 }}>
            <Muted>Weight</Muted>
            <Text style={{ fontSize: 22, fontWeight: '700', color: colors.ink }}>{current} lb</Text>
            <Text style={{ fontSize: 14, fontWeight: '600', color: colors.accent }}>
              {lost > 0 ? `−${lost} lb since start` : 'Tap to log your weight'}
            </Text>
          </View>
          <Text style={{ fontSize: 15, fontWeight: '600', color: colors.accent }}>Log</Text>
        </Card>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        onPress={() => requirePremium(() => router.push('/add/feeling'))}
        style={{ minHeight: 56, borderRadius: 16, borderWidth: 2, borderColor: colors.border, backgroundColor: colors.card, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ fontSize: 16, fontWeight: '600', color: colors.ink }}>How are you feeling today?</Text>
      </Pressable>
    </Screen>
  );
}
