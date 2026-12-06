import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { BackButton } from '@/components/back-header';
import { TrendChart } from '@/components/trend-chart';
import { Card, FlagPill, Muted, Screen, SectionTitle, Title } from '@/components/ui';
import { formatDate } from '@/lib/dates';
import { useLocale, useT } from '@/lib/i18n';
import { buildSeries, rangeText, trendLabel } from '@/lib/markers';
import { usePersonReports } from '@/lib/store';
import { colors, space } from '@/lib/theme';

export default function MarkerScreen() {
  const { key } = useLocalSearchParams<{ key: string }>();
  const t = useT();
  const locale = useLocale();
  const reports = usePersonReports();
  const series = useMemo(() => buildSeries(reports).find((s) => s.key === key), [reports, key]);
  const [width, setWidth] = useState(0);

  if (!series) {
    return (
      <Screen>
        <BackButton />
        <Muted>{t('rep.notFound')}</Muted>
      </Screen>
    );
  }

  const latestExplained = [...series.points].reverse().find((p) => p.marker.explanation);
  const last = series.points[series.points.length - 1];

  return (
    <Screen>
      <BackButton />
      <View style={{ gap: 4 }}>
        <Title>{series.name}</Title>
        <Muted>{t(`cat.${series.category}`)}</Muted>
      </View>
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={{ fontSize: 28, fontWeight: '700', color: colors.ink }}>
            {last.valueText}
            <Text style={{ fontSize: 15, fontWeight: '400', color: colors.muted }}>{series.unit ? ` ${series.unit}` : ''}</Text>
          </Text>
          <FlagPill flag={last.flag} label={t(`flag.${last.flag}`)} />
        </View>
        {trendLabel(series, t) ? <Muted>{trendLabel(series, t)}</Muted> : null}
        <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
          <TrendChart series={series} width={width} locale={locale} />
        </View>
      </Card>

      {latestExplained ? (
        <Card>
          <SectionTitle>{t('tr.about')}</SectionTitle>
          <Text style={{ fontSize: 16, lineHeight: 24, color: colors.ink }}>{latestExplained.marker.explanation}</Text>
        </Card>
      ) : null}

      <Card style={{ gap: 0 }}>
        <SectionTitle>{t('tr.history')}</SectionTitle>
        {[...series.points].reverse().map((p, i) => (
          <Pressable
            key={i}
            accessibilityRole="button"
            onPress={() => router.push({ pathname: '/report/[id]', params: { id: p.reportId } })}
            style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: space.m, borderBottomWidth: 1, borderBottomColor: colors.line, gap: space.m }}>
            <View style={{ gap: 2 }}>
              <Text style={{ fontSize: 16, color: colors.ink }}>{formatDate(p.date, locale)}</Text>
              {rangeText(p.marker) ? <Text style={{ fontSize: 13, color: colors.muted }}>{t('rep.range', { range: rangeText(p.marker) })}</Text> : null}
            </View>
            <View style={{ alignItems: 'flex-end', gap: 4 }}>
              <Text style={{ fontSize: 17, fontWeight: '700', color: colors.ink }}>{p.valueText}</Text>
              <FlagPill flag={p.flag} label={t(`flag.${p.flag}`)} />
            </View>
          </Pressable>
        ))}
      </Card>
      <Muted style={{ fontSize: 13, lineHeight: 19 }}>{t('rep.disclaimer')}</Muted>
    </Screen>
  );
}
