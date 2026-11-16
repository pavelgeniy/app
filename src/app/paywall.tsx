import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Linking, Platform, Pressable, Text, View } from 'react-native';
import { PACKAGE_TYPE, type PurchasesPackage } from 'react-native-purchases';

import { Button, Muted, Screen, Title } from '@/components/ui';
import { PRIVACY_URL, TERMS_URL } from '@/lib/links';
import { buy, purchasesEnabled, restore, usePurchases } from '@/lib/purchases';
import { useStore } from '@/lib/store';
import { colors, radius, space } from '@/lib/theme';


const FEATURES = [
  'Snap a meal, get protein in seconds',
  'Protein and water tracking',
  'Weight trends and dose history',
  'Side-effect journal',
  'Doctor-ready PDF report',
];

function weekly(pkg: PurchasesPackage): string {
  const weeks = pkg.packageType === PACKAGE_TYPE.ANNUAL ? 52 : pkg.packageType === PACKAGE_TYPE.MONTHLY ? 4.33 : 0;
  if (!weeks) return '';
  const per = pkg.product.price / weeks;
  return `${pkg.product.currencyCode === 'USD' ? '$' : ''}${per.toFixed(2)}/week`;
}

function close() {
  useStore.getState().setPaywallSeen();
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

export default function Paywall() {
  const { packages, ready } = usePurchases();
  const annual = useMemo(() => packages.find((p) => p.packageType === PACKAGE_TYPE.ANNUAL), [packages]);
  const monthly = useMemo(() => packages.find((p) => p.packageType === PACKAGE_TYPE.MONTHLY), [packages]);
  const [selected, setSelected] = useState<'annual' | 'monthly'>('annual');
  const [busy, setBusy] = useState(false);

  const pkg = selected === 'annual' ? annual : monthly;
  const trial = annual?.product.introPrice;

  async function onBuy() {
    if (!purchasesEnabled) return close(); // dev mode: everything unlocked
    if (!pkg) return;
    setBusy(true);
    const result = await buy(pkg);
    setBusy(false);
    if (result === 'purchased') close();
    else if (result === 'error') Alert.alert('Purchase failed', 'Please try again.');
  }

  async function onRestore() {
    setBusy(true);
    const ok = await restore();
    setBusy(false);
    if (ok) close();
    else Alert.alert('Nothing to restore', `We could not find an active subscription for this ${Platform.OS === 'android' ? 'Google account' : 'Apple ID'}.`);
  }

  const terms =
    selected === 'annual' && annual
      ? `${trial ? `Free for ${trial.periodNumberOfUnits} ${trial.periodUnit.toLowerCase()}s, then ` : ''}${annual.product.priceString} per year. Renews automatically. Cancel anytime in your account settings at least 24 hours before the period ends.`
      : monthly
        ? `${monthly.product.priceString} per month. Renews automatically. Cancel anytime in your account settings.`
        : '';

  return (
    <Screen
      footer={
        <>
          <Button
            label={busy ? 'Please wait…' : selected === 'annual' && trial ? 'Start free trial' : 'Continue'}
            onPress={onBuy}
            disabled={busy || (purchasesEnabled && !pkg)}
          />
          {terms ? <Muted style={{ textAlign: 'center', fontSize: 12, lineHeight: 17 }}>{terms}</Muted> : null}
          <View style={{ flexDirection: 'row', justifyContent: 'center', gap: space.xl }}>
            <Pressable accessibilityRole="button" onPress={onRestore} hitSlop={10}>
              <Text style={{ color: colors.accent, fontSize: 13 }}>Restore purchases</Text>
            </Pressable>
            <Pressable accessibilityRole="link" onPress={() => Linking.openURL(TERMS_URL)} hitSlop={10}>
              <Text style={{ color: colors.accent, fontSize: 13 }}>Terms</Text>
            </Pressable>
            <Pressable accessibilityRole="link" onPress={() => Linking.openURL(PRIVACY_URL)} hitSlop={10}>
              <Text style={{ color: colors.accent, fontSize: 13 }}>Privacy</Text>
            </Pressable>
          </View>
        </>
      }>
      <View style={{ alignItems: 'flex-end' }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close"
          onPress={close}
          style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: colors.line, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ fontSize: 18, color: colors.muted }}>✕</Text>
        </Pressable>
      </View>
      <Title>Stay on track with Steady Premium</Title>
      <View style={{ gap: space.m }}>
        {FEATURES.map((f) => (
          <View key={f} style={{ flexDirection: 'row', gap: space.m, alignItems: 'center' }}>
            <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: colors.accentSoft, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ color: colors.accent, fontWeight: '700' }}>✓</Text>
            </View>
            <Text style={{ fontSize: 16, color: colors.ink, flex: 1 }}>{f}</Text>
          </View>
        ))}
      </View>

      {!ready ? (
        <ActivityIndicator color={colors.accent} />
      ) : !purchasesEnabled ? (
        <Muted>Test mode: subscriptions are not connected yet, so Premium is unlocked.</Muted>
      ) : (
        <View style={{ gap: space.s }}>
          {annual ? (
            <PlanOption
              title="Yearly"
              detail={trial ? `Free trial, then ${annual.product.priceString}/year` : `${annual.product.priceString}/year`}
              right={weekly(annual)}
              badge="BEST VALUE"
              selected={selected === 'annual'}
              onPress={() => setSelected('annual')}
            />
          ) : null}
          {monthly ? (
            <PlanOption
              title="Monthly"
              detail={`${monthly.product.priceString}/month`}
              right={weekly(monthly)}
              selected={selected === 'monthly'}
              onPress={() => setSelected('monthly')}
            />
          ) : null}
        </View>
      )}
    </Screen>
  );
}

function PlanOption(p: { title: string; detail: string; right: string; badge?: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected: p.selected }}
      onPress={p.onPress}
      style={{
        minHeight: 72,
        borderRadius: radius.button,
        borderWidth: 2,
        borderColor: p.selected ? colors.accent : colors.border,
        backgroundColor: colors.card,
        padding: space.l,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}>
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 17, fontWeight: '600', color: colors.ink }}>{p.title}</Text>
        <Text style={{ fontSize: 14, color: colors.muted }}>{p.detail}</Text>
      </View>
      <View style={{ alignItems: 'flex-end', gap: 4 }}>
        {p.badge ? (
          <Text style={{ fontSize: 12, fontWeight: '700', color: colors.white, backgroundColor: colors.accent, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8, overflow: 'hidden' }}>
            {p.badge}
          </Text>
        ) : null}
        <Text style={{ fontSize: 14, fontWeight: '600', color: colors.ink }}>{p.right}</Text>
      </View>
    </Pressable>
  );
}
