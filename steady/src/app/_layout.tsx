import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { scheduleReminders } from '@/lib/notifications';
import { usePurchases, usePurchasesSetup } from '@/lib/purchases';
import { useHydrated, useStore } from '@/lib/store';
import { colors } from '@/lib/theme';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const hydrated = useHydrated();
  const profile = useStore((s) => s.profile);
  const isPremium = usePurchases((s) => s.isPremium);
  usePurchasesSetup();

  useEffect(() => {
    if (hydrated) SplashScreen.hideAsync();
  }, [hydrated]);

  // Keep reminders in sync with the profile and plan.
  useEffect(() => {
    if (profile) scheduleReminders(profile, { proteinNudge: isPremium }).catch((e) => console.warn(e));
  }, [profile, isPremium]);

  if (!hydrated) return null;

  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="onboarding" options={{ gestureEnabled: false }} />
        <Stack.Screen name="paywall" options={{ presentation: 'modal' }} />
        <Stack.Screen name="add" options={{ presentation: 'modal' }} />
      </Stack>
    </>
  );
}
