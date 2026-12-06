import * as DocumentPicker from 'expo-document-picker';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, Text, View } from 'react-native';

import { CloseButton } from '@/components/close-button';
import { Button, Card, Muted, Screen, Subtitle, Title } from '@/components/ui';
import { analyzeReport, AnalyzeError, pdfToUpload, photoToUpload, type Upload } from '@/lib/analyze';
import { toDay } from '@/lib/dates';
import { useT } from '@/lib/i18n';
import { usePurchases } from '@/lib/purchases';
import { FREE_SCANS, useActivePerson, useStore } from '@/lib/store';
import { colors, space } from '@/lib/theme';

const MAX_PAGES = 5;

type Page = { id: string; kind: 'photo' | 'pdf'; uri: string; name: string; webBase64?: string };

export default function Scan() {
  const t = useT();
  const language = useStore((s) => s.language);
  const aiConsent = useStore((s) => s.aiConsent);
  const setAiConsent = useStore((s) => s.setAiConsent);
  const person = useActivePerson();
  const [pages, setPages] = useState<Page[]>([]);
  const [busy, setBusy] = useState(false);

  const photoCount = pages.filter((p) => p.kind === 'photo').length;
  const locked = () => !usePurchases.getState().isPremium && useStore.getState().scansUsed >= FREE_SCANS;

  async function addPhotos(source: 'camera' | 'library') {
    if (source === 'camera') {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) return Alert.alert(t('scan.camera'), t('scan.camDenied'));
    }
    const room = MAX_PAGES - photoCount;
    if (room <= 0) return;
    const res =
      source === 'camera'
        ? await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 1 })
        : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 1, allowsMultipleSelection: true, selectionLimit: room });
    if (res.canceled) return;
    const added = res.assets.slice(0, room).map((a, i) => ({ id: `${Date.now()}-${i}`, kind: 'photo' as const, uri: a.uri, name: '' }));
    // Photos and a PDF are not mixed: adding photos replaces a chosen PDF.
    setPages((prev) => [...prev.filter((p) => p.kind === 'photo'), ...added].slice(0, MAX_PAGES));
  }

  async function addPdf() {
    const res = await DocumentPicker.getDocumentAsync({ type: 'application/pdf', copyToCacheDirectory: true });
    if (res.canceled || !res.assets[0]) return;
    const a = res.assets[0];
    setPages([{ id: String(Date.now()), kind: 'pdf', uri: a.uri, name: a.name, webBase64: a.base64 }]);
  }

  async function analyze() {
    if (locked()) return router.push('/paywall');
    if (!person) return;
    setBusy(true);
    try {
      const uploads: Upload[] = [];
      for (const p of pages) uploads.push(p.kind === 'pdf' ? await pdfToUpload(p.uri, p.webBase64) : await photoToUpload(p.uri));
      const r = await analyzeReport(uploads, language);
      const s = useStore.getState();
      s.countScan();
      const id = s.addReport({
        personId: person.id,
        date: r.date || toDay(new Date()),
        labName: r.labName,
        source: 'scan',
        summary: r.summary,
        questions: r.questions,
        seeDoctorSoon: r.seeDoctorSoon,
        markers: r.markers,
        language,
      });
      router.replace({ pathname: '/report/[id]', params: { id } });
    } catch (e) {
      const code = e instanceof AnalyzeError ? e.code : 'failed';
      Alert.alert(t('common.error'), t(`scan.err.${code}`));
    } finally {
      setBusy(false);
    }
  }

  if (busy) {
    return (
      <Screen scroll={false}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.l }}>
          <ActivityIndicator size="large" color={colors.accent} />
          <Title>{t('scan.working')}</Title>
          <Muted>{t('scan.workingHint')}</Muted>
        </View>
      </Screen>
    );
  }

  if (!aiConsent) {
    return (
      <Screen footer={<Button label={t('scan.consent.agree')} onPress={() => setAiConsent(true)} />}>
        <CloseButton label={t('pay.close')} />
        <Title>{t('scan.consent.title')}</Title>
        <Card>
          <Text style={{ fontSize: 16, lineHeight: 24, color: colors.ink }}>{t('scan.consent.text')}</Text>
        </Card>
      </Screen>
    );
  }

  return (
    <Screen footer={pages.length > 0 ? <Button label={t('scan.analyze')} onPress={analyze} /> : undefined}>
      <CloseButton label={t('pay.close')} />
      <Title>{t('scan.title')}</Title>
      <Subtitle>{t('scan.text')}</Subtitle>

      <View style={{ gap: space.s }}>
        <Button label={t('scan.camera')} onPress={() => addPhotos('camera')} disabled={photoCount >= MAX_PAGES} />
        <Button kind="secondary" label={t('scan.library')} onPress={() => addPhotos('library')} disabled={photoCount >= MAX_PAGES} />
        <Button kind="secondary" label={t('scan.pdf')} onPress={addPdf} />
      </View>

      {pages.length > 0 && pages[0].kind === 'photo' ? <Muted>{t('scan.pages', { n: pages.length })}</Muted> : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.m }}>
        {pages.map((p) => (
          <View key={p.id} style={{ width: 96, gap: 4 }}>
            {p.kind === 'photo' ? (
              <Image source={{ uri: p.uri }} style={{ width: 96, height: 128, borderRadius: 12, backgroundColor: colors.line }} contentFit="cover" />
            ) : (
              <View style={{ width: 96, height: 128, borderRadius: 12, backgroundColor: colors.accentSoft, alignItems: 'center', justifyContent: 'center', padding: 6 }}>
                <Text style={{ color: colors.accentInk, fontWeight: '800', fontSize: 18 }}>{t('scan.pdfFile')}</Text>
                <Text numberOfLines={3} style={{ color: colors.accentInk, fontSize: 11, textAlign: 'center' }}>{p.name}</Text>
              </View>
            )}
            <Pressable accessibilityRole="button" onPress={() => setPages(pages.filter((x) => x.id !== p.id))} hitSlop={8} style={{ minHeight: 32, justifyContent: 'center' }}>
              <Text style={{ color: colors.bad, fontSize: 14, textAlign: 'center' }}>{t('scan.remove')}</Text>
            </Pressable>
          </View>
        ))}
      </View>
    </Screen>
  );
}
