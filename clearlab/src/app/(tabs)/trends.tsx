import { router } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, Text, View } from 'react-native';

import { PersonSwitcher } from '@/components/person-switcher';
import { TrendChart } from '@/components/trend-chart';
import { Button, Card, FlagPill, Muted, Screen, SectionTitle, Title } from '@/components/ui';
import { useLocale, useT } from '@/lib/i18n';
import { buildSeries, trendLabel } from '@/lib/markers';
import { usePurchases } from '@/lib/purchases';
import { usePersonReports } from '@/lib/store';
import { colors, space } from '@/lib/theme';
import { CATEGORIES } from '@/lib/types';

export default function Trends() {
  const t = useT();
  const locale = useLocale();
  const reports = usePersonReports();
  const isPremium = usePurchases((s) => s.isPremium);
  const series = useMemo(() => buildSeries(reports), [reports]);

  return (
    <Screen>
      <Title>{t('tr.title')}</Title>
      <PersonSwitcher />
      {series.length === 0 ? (
        <Card>
          <Muted style={{ fontSize: 16, lineHeight: 23 }}>{t('tr.empty')}</Muted>
        </Card>
      ) : !isPremium ? (
        <Card>
          <Text style={{ fontSize: 18, fontWeight: '700', color: colors.ink }}>{t('tr.locked')}</Text>
          <Button label={t('set.upgrade')} onPress={() => router.push('/paywall')} />
        </Card>
      ) : (
        CATEGORIES.map((c) => {
          const items = series.filter((s) => s.category === c);
          if (!items.length) return null;
          return (
            <View key={c} style={{ gap: space.s }}>
              <SectionTitle>{t(`cat.${c}`)}</SectionTitle>
              {items.map((s) => {
                const last = s.points[s.points.length - 1];
                return (
                  <Pressable key={s.key} accessibilityRole="button" onPress={() => router.push({ pathname: '/marker/[key]', params: { key: s.key } })}>
                    <Card style={{ flexDirection: 'row', alignItems: 'center', gap: space.m }}>
                      <View style={{ flex: 1, gap: 4 }}>
                        <Text style={{ fontSize: 16, fontWeight: '600', color: colors.ink }}>{s.name}</Text>
                        <Text style={{ fontSize: 18, fontWeight: '700', color: colors.ink }}>
                          {last.valueText}
                          <Text style={{ fontSize: 13, fontWeight: '400', color: colors.muted }}>{s.unit ? ` ${s.unit}` : ''}</Text>
                        </Text>
                        <FlagPill flag={last.flag} label={t(`flag.${last.flag}`)} />
                        {trendLabel(s, t) ? <Muted style={{ fontSize: 13 }}>{trendLabel(s, t)}</Muted> : null}
                      </View>
                      <TrendChart series={s} width={110} height={56} locale={locale} compact />
                    </Card>
                  </Pressable>
                );
              })}
            </View>
          );
        })
      )}
    </Screen>
  );
}
