import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Linking, Pressable, Text, View } from 'react-native';
import { PACKAGE_TYPE, type PurchasesPackage } from 'react-native-purchases';

import { Button, Muted, Screen, Title } from '@/components/ui';
import { useLocale, useT, type T } from '@/lib/i18n';
import { PRIVACY_URL, TERMS_URL } from '@/lib/links';
import { buy, purchasesEnabled, restore, usePurchases } from '@/lib/purchases';
import { useStore } from '@/lib/store';
import { colors, radius, space } from '@/lib/theme';

const FEATURES = ['pay.f1', 'pay.f2', 'pay.f3', 'pay.f4', 'pay.f5'] as const;

function weekly(pkg: PurchasesPackage, t: T, locale: string): string {
  const weeks = pkg.packageType === PACKAGE_TYPE.ANNUAL ? 52 : pkg.packageType === PACKAGE_TYPE.MONTHLY ? 4.33 : 0;
  if (!weeks) return '';
  const per = pkg.product.price / weeks;
  let price: string;
  try {
    price = new Intl.NumberFormat(locale, { style: 'currency', currency: pkg.product.currencyCode }).format(per);
  } catch {
    price = per.toFixed(2);
  }
  return t('pay.perWeek', { price });
}

function trialDays(p: { periodNumberOfUnits: number; periodUnit: string }): number {
  const u = p.periodUnit.toUpperCase();
  return p.periodNumberOfUnits * (u === 'WEEK' ? 7 : u === 'MONTH' ? 30 : 1);
}

function close() {
  useStore.getState().setPaywallSeen();
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

export default function Paywall() {
  const t = useT();
  const locale = useLocale();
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
    else if (result === 'error') Alert.alert(t('common.error'), t('pay.failed'));
  }

  async function onRestore() {
    setBusy(true);
    const ok = await restore();
    setBusy(false);
    if (ok) close();
    else Alert.alert(t('pay.restore'), t('pay.nothing'));
  }

  const terms =
    selected === 'annual' && annual
      ? t('pay.termsYear', { trial: trial ? t('pay.trialPrefix', { n: trialDays(trial) }) : '', price: annual.product.priceString })
      : monthly
        ? t('pay.termsMonth', { price: monthly.product.priceString })
        : '';

  return (
    <Screen
      footer={
        <>
          <Button
            label={busy ? t('pay.wait') : selected === 'annual' && trial ? t('pay.startTrial') : t('onb.continue')}
            onPress={onBuy}
            disabled={busy || (purchasesEnabled && !pkg)}
          />
          {terms ? <Muted style={{ textAlign: 'center', fontSize: 12, lineHeight: 17 }}>{terms}</Muted> : null}
          <View style={{ flexDirection: 'row', justifyContent: 'center', gap: space.xl }}>
            <Pressable accessibilityRole="button" onPress={onRestore} hitSlop={10}>
              <Text style={{ color: colors.accent, fontSize: 13 }}>{t('pay.restore')}</Text>
            </Pressable>
            <Pressable accessibilityRole="link" onPress={() => Linking.openURL(TERMS_URL)} hitSlop={10}>
              <Text style={{ color: colors.accent, fontSize: 13 }}>{t('pay.terms')}</Text>
            </Pressable>
            <Pressable accessibilityRole="link" onPress={() => Linking.openURL(PRIVACY_URL)} hitSlop={10}>
              <Text style={{ color: colors.accent, fontSize: 13 }}>{t('pay.privacy')}</Text>
            </Pressable>
          </View>
        </>
      }>
      <View style={{ alignItems: 'flex-end' }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('pay.close')}
          onPress={close}
          style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: colors.line, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ fontSize: 18, color: colors.muted }}>✕</Text>
        </Pressable>
      </View>
      <Title>{t('pay.title')}</Title>
      <View style={{ gap: space.m }}>
        {FEATURES.map((f) => (
          <View key={f} style={{ flexDirection: 'row', gap: space.m, alignItems: 'center' }}>
            <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: colors.accentSoft, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ color: colors.accent, fontWeight: '700' }}>✓</Text>
            </View>
            <Text style={{ fontSize: 16, color: colors.ink, flex: 1 }}>{t(f)}</Text>
          </View>
        ))}
      </View>

      {!ready ? (
        <ActivityIndicator color={colors.accent} />
      ) : !purchasesEnabled ? (
        <Muted>{t('pay.testMode')}</Muted>
      ) : (
        <View style={{ gap: space.s }}>
          {annual ? (
            <PlanOption
              title={t('pay.yearly')}
              detail={trial ? t('pay.trialThen', { price: annual.product.priceString }) : t('pay.perYear', { price: annual.product.priceString })}
              right={weekly(annual, t, locale)}
              badge={t('pay.best')}
              selected={selected === 'annual'}
              onPress={() => setSelected('annual')}
            />
          ) : null}
          {monthly ? (
            <PlanOption
              title={t('pay.monthly')}
              detail={t('pay.perMonth', { price: monthly.product.priceString })}
              right={weekly(monthly, t, locale)}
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
