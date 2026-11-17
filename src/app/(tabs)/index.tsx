import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { PersonSwitcher } from '@/components/person-switcher';
import { Card, Muted, Screen, Title } from '@/components/ui';
import { formatDate } from '@/lib/dates';
import { useLocale, useT } from '@/lib/i18n';
import { outCount } from '@/lib/markers';
import { usePurchases } from '@/lib/purchases';
import { FREE_SCANS, useActivePerson, usePersonReports, useStore } from '@/lib/store';
import { colors, flagColors, radius, space } from '@/lib/theme';

export default function Results() {
  const t = useT();
  const locale = useLocale();
  const person = useActivePerson();
  const reports = usePersonReports();
  const isPremium = usePurchases((s) => s.isPremium);
  const scansUsed = useStore((s) => s.scansUsed);
  const freeLeft = Math.max(0, FREE_SCANS - scansUsed);

  return (
    <Screen>
      <Title>{person?.name ? `${t('res.hello')} · ${person.name}` : t('res.hello')}</Title>
      <PersonSwitcher />

      <Pressable
        accessibilityRole="button"
        onPress={() => router.push('/scan')}
        style={({ pressed }) => ({
          backgroundColor: colors.accent,
          borderRadius: radius.card,
          padding: space.xl,
          gap: space.s,
          opacity: pressed ? 0.9 : 1,
        })}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.m }}>
          <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' }}>
            <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke={colors.white} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <Path d="M4 8V5a1 1 0 011-1h3M16 4h3a1 1 0 011 1v3M20 16v3a1 1 0 01-1 1h-3M8 20H5a1 1 0 01-1-1v-3M7 12h10" />
            </Svg>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: colors.white, fontSize: 20, fontWeight: '700' }}>{t('res.scan.title')}</Text>
            <Text style={{ color: '#DCE3FF', fontSize: 15 }}>{t('res.scan.text')}</Text>
          </View>
        </View>
        {!isPremium ? <Text style={{ color: '#DCE3FF', fontSize: 13 }}>{t('res.freeLeft', { n: freeLeft })}</Text> : null}
      </Pressable>
      <Pressable accessibilityRole="button" onPress={() => router.push('/manual')} hitSlop={8} style={{ alignSelf: 'center', minHeight: 44, justifyContent: 'center' }}>
        <Text style={{ color: colors.accent, fontSize: 16, fontWeight: '600' }}>{t('res.manual')}</Text>
      </Pressable>

      {reports.length === 0 ? (
        <Card>
          <Muted style={{ fontSize: 16, lineHeight: 23 }}>{t('res.empty')}</Muted>
        </Card>
      ) : (
        reports.map((r) => {
          const out = outCount(r);
          const c = out > 0 ? flagColors.high : flagColors.normal;
          return (
            <Pressable key={r.id} accessibilityRole="button" onPress={() => router.push({ pathname: '/report/[id]', params: { id: r.id } })}>
              <Card>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: space.m }}>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={{ fontSize: 18, fontWeight: '700', color: colors.ink }}>{formatDate(r.date, locale)}</Text>
                    <Muted>
                      {[r.labName || (r.source === 'manual' ? t('rep.manual') : ''), t('res.values', { n: r.markers.length })].filter(Boolean).join(' · ')}
                    </Muted>
                  </View>
                  <Text style={{ fontSize: 22, color: colors.muted }}>›</Text>
                </View>
                <View style={{ backgroundColor: c.bg, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 6, alignSelf: 'flex-start' }}>
                  <Text style={{ color: c.fg, fontWeight: '700', fontSize: 14 }}>{out > 0 ? t('res.out', { n: out }) : t('res.allIn')}</Text>
                </View>
              </Card>
            </Pressable>
          );
        })
      )}
    </Screen>
  );
}
