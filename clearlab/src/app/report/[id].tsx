import { router, useLocalSearchParams } from 'expo-router';
import { Alert, Platform, Text, View } from 'react-native';

import { BackButton } from '@/components/back-header';
import { MarkerRow } from '@/components/marker-row';
import { Button, Card, Muted, Screen, SectionTitle, Title } from '@/components/ui';
import { formatDate } from '@/lib/dates';
import { useLocale, useT } from '@/lib/i18n';
import { isOut } from '@/lib/markers';
import { requirePremium } from '@/lib/premium';
import { shareReport } from '@/lib/report';
import { useStore } from '@/lib/store';
import { colors, space } from '@/lib/theme';
import { CATEGORIES } from '@/lib/types';

export default function ReportScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const t = useT();
  const locale = useLocale();
  const report = useStore((s) => s.reports.find((r) => r.id === id));
  const person = useStore((s) => s.people.find((p) => p.id === report?.personId));
  const language = useStore((s) => s.language);

  if (!report) {
    return (
      <Screen>
        <BackButton />
        <Muted>{t('rep.notFound')}</Muted>
      </Screen>
    );
  }

  const out = report.markers.filter((m) => isOut(m.flag));
  const groups = CATEGORIES.map((c) => ({ c, ms: report.markers.filter((m) => m.category === c) })).filter((g) => g.ms.length);
  const openTrend = (key: string) => requirePremium(() => router.push({ pathname: '/marker/[key]', params: { key } }));

  function remove() {
    const doRemove = () => {
      useStore.getState().removeReport(report!.id);
      router.back();
    };
    if (Platform.OS === 'web') return doRemove();
    Alert.alert(t('rep.delete'), t('rep.deleteConfirm'), [
      { text: t('rep.cancel'), style: 'cancel' },
      { text: t('set.delete'), style: 'destructive', onPress: doRemove },
    ]);
  }

  return (
    <Screen>
      <BackButton />
      <View style={{ gap: 4 }}>
        <Title>{formatDate(report.date, locale)}</Title>
        <Muted>{[report.labName, report.source === 'manual' ? t('rep.manual') : '', person?.name].filter(Boolean).join(' · ')}</Muted>
      </View>

      {report.seeDoctorSoon ? (
        <View style={{ backgroundColor: colors.badSoft, borderRadius: 16, padding: space.l }}>
          <Text style={{ color: colors.bad, fontSize: 15, lineHeight: 22, fontWeight: '600' }}>{t('rep.seeDoctor')}</Text>
        </View>
      ) : null}

      {report.summary ? (
        <Card>
          <SectionTitle>{t('rep.summary')}</SectionTitle>
          <Text style={{ fontSize: 16, lineHeight: 24, color: colors.ink }}>{report.summary}</Text>
        </Card>
      ) : null}

      {out.length > 0 ? (
        <Card style={{ gap: 0 }}>
          <SectionTitle>{t('rep.attention')}</SectionTitle>
          {out.map((m, i) => (
            <MarkerRow key={`o${i}`} m={m} onOpenTrend={() => openTrend(m.key)} />
          ))}
        </Card>
      ) : null}

      {groups.map((g) => (
        <Card key={g.c} style={{ gap: 0 }}>
          <SectionTitle>{t(`cat.${g.c}`)}</SectionTitle>
          {g.ms.map((m, i) => (
            <MarkerRow key={`${g.c}${i}`} m={m} onOpenTrend={() => openTrend(m.key)} />
          ))}
        </Card>
      ))}

      {report.questions.length > 0 ? (
        <Card>
          <SectionTitle>{t('rep.questions')}</SectionTitle>
          {report.questions.map((q, i) => (
            <Text key={i} style={{ fontSize: 16, lineHeight: 23, color: colors.ink }}>{`${i + 1}. ${q}`}</Text>
          ))}
        </Card>
      ) : null}

      <Muted style={{ fontSize: 13, lineHeight: 19 }}>{t('rep.disclaimer')}</Muted>
      <Button label={t('rep.share')} onPress={() => requirePremium(() => shareReport(report, person, language).catch((e) => console.warn(e)))} />
      <Button kind="danger" label={t('rep.delete')} onPress={remove} />
    </Screen>
  );
}
