import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Linking, Platform, Switch, Text, View } from 'react-native';

import { Button, Card, Field, Muted, Row, Screen, Title } from '@/components/ui';
import { WEEKDAYS } from '@/lib/dates';
import { PRIVACY_URL, SUPPORT_EMAIL, SUPPORT_URL, TERMS_URL } from '@/lib/links';
import { purchasesEnabled, restore, usePurchases } from '@/lib/purchases';
import { useStore } from '@/lib/store';
import { colors } from '@/lib/theme';

export default function Profile() {
  const { profile, updateProfile, deleteAllData } = useStore();
  const isPremium = usePurchases((s) => s.isPremium);
  const [dose, setDose] = useState(String(profile?.doseMg ?? ''));
  const [protein, setProtein] = useState(String(profile?.proteinGoalG ?? ''));
  if (!profile) return null;

  function save() {
    const d = parseFloat(dose.replace(',', '.'));
    const p = parseInt(protein, 10);
    updateProfile({
      doseMg: Number.isFinite(d) && d > 0 ? d : profile!.doseMg,
      proteinGoalG: Number.isFinite(p) && p > 0 ? p : profile!.proteinGoalG,
    });
    Alert.alert('Saved');
  }

  function confirmDelete() {
    Alert.alert('Delete all data?', 'This removes every entry and your plan from this phone. It cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          deleteAllData();
          router.replace('/onboarding');
        },
      },
    ]);
  }

  return (
    <Screen>
      <Title>Profile</Title>
      <Card>
        <Row label="Medication" value={profile.medication} />
        <Row label="Schedule" value={profile.frequency === 'weekly' ? `Weekly, ${WEEKDAYS[profile.shotWeekday - 1]}` : 'Daily'} />
        <Row label="Goal weight" value={`${profile.goalWeightLb} lb`} />
        <Row label="Water goal" value={`${profile.waterGoalOz} fl oz`} />
      </Card>

      <Card>
        <Field label="Current dose, mg" value={dose} onChangeText={setDose} keyboardType="decimal-pad" />
        <Field label="Daily protein goal, g" value={protein} onChangeText={setProtein} keyboardType="number-pad" />
        <Button label="Save" onPress={save} />
      </Card>

      <Card style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text style={{ fontSize: 16, color: colors.ink, fontWeight: '600' }}>Reminders</Text>
        <Switch
          accessibilityLabel="Reminders"
          value={profile.remindersOn}
          onValueChange={(v) => updateProfile({ remindersOn: v })}
          trackColor={{ true: colors.accent }}
        />
      </Card>

      <Card>
        <Row label="Plan" value={isPremium ? 'Premium' : 'Free'} />
        {!isPremium ? <Button label="Upgrade to Premium" onPress={() => router.push('/paywall')} /> : null}
        {purchasesEnabled ? (
          <Button
            kind="secondary"
            label="Restore purchases"
            onPress={async () => Alert.alert((await restore()) ? 'Premium restored' : 'No active subscription found')}
          />
        ) : null}
        <Muted>
          {Platform.OS === 'android'
            ? 'Manage or cancel your subscription in Google Play › Payments & subscriptions.'
            : 'Manage or cancel your subscription in iPhone Settings › your name › Subscriptions.'}
        </Muted>
      </Card>

      <View style={{ gap: 8 }}>
        {SUPPORT_EMAIL ? <Muted>Support: {SUPPORT_EMAIL}</Muted> : null}
        {SUPPORT_URL ? <Button kind="secondary" label="Help & Support" onPress={() => Linking.openURL(SUPPORT_URL)} /> : null}
        {PRIVACY_URL ? <Button kind="secondary" label="Privacy Policy" onPress={() => Linking.openURL(PRIVACY_URL)} /> : null}
        <Button kind="secondary" label="Terms of Use" onPress={() => Linking.openURL(TERMS_URL)} />
        <Button kind="danger" label="Delete all data" onPress={confirmDelete} />
      </View>
      <Muted style={{ fontSize: 12 }}>
        Steady is a personal log, not a medical device, and does not give medical advice. Always follow your healthcare provider.
      </Muted>
    </Screen>
  );
}
