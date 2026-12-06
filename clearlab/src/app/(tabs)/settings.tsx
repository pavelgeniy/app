import Constants from 'expo-constants';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Linking, Platform, Pressable, Switch, Text, View } from 'react-native';

import { Button, Card, Chip, Field, LinkRow, Muted, Screen, SectionTitle, Title, styles } from '@/components/ui';
import { LANGS, LANGUAGE_LABELS, useT } from '@/lib/i18n';
import { PRIVACY_URL, SUPPORT_EMAIL, SUPPORT_URL, TERMS_URL } from '@/lib/links';
import { requirePremium } from '@/lib/premium';
import { restore, usePurchases } from '@/lib/purchases';
import { useStore } from '@/lib/store';
import { colors, space } from '@/lib/theme';

function confirm(title: string, message: string, ok: string, cancel: string, onOk: () => void) {
  if (Platform.OS === 'web') return onOk();
  Alert.alert(title, message, [
    { text: cancel, style: 'cancel' },
    { text: ok, style: 'destructive', onPress: onOk },
  ]);
}

export default function Settings() {
  const t = useT();
  const isPremium = usePurchases((s) => s.isPremium);
  const language = useStore((s) => s.language);
  const setLanguage = useStore((s) => s.setLanguage);
  const people = useStore((s) => s.people);
  const aiConsent = useStore((s) => s.aiConsent);
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState('');

  function addPerson() {
    if (!newName.trim()) return;
    useStore.getState().addPerson({ name: newName.trim(), sex: 'unspecified', birthYear: null });
    setNewName('');
    setAdding(false);
  }

  const open = (url: string) => url && Linking.openURL(url);

  return (
    <Screen>
      <Title>{t('set.title')}</Title>

      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={{ fontSize: 17, fontWeight: '600', color: colors.ink }}>{t('set.premium')}</Text>
          {isPremium ? (
            <Text style={{ color: colors.good, fontWeight: '700' }}>{t('set.premiumActive')}</Text>
          ) : (
            <Pressable accessibilityRole="button" onPress={() => router.push('/paywall')} hitSlop={8}>
              <Text style={{ color: colors.accent, fontWeight: '700', fontSize: 16 }}>{t('set.upgrade')}</Text>
            </Pressable>
          )}
        </View>
      </Card>

      <SectionTitle>{t('set.people')}</SectionTitle>
      <Card style={{ gap: 0 }}>
        {people.map((p) => (
          <View key={p.id} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 48 }}>
            <Text style={{ fontSize: 17, color: colors.ink }}>{p.name || t('set.me')}</Text>
            {people.length > 1 ? (
              <Pressable
                accessibilityRole="button"
                hitSlop={8}
                onPress={() =>
                  confirm(t('set.delete'), t('set.removePerson', { name: p.name || t('set.me') }), t('set.delete'), t('rep.cancel'), () =>
                    useStore.getState().removePerson(p.id),
                  )
                }>
                <Text style={{ color: colors.bad, fontSize: 15 }}>{t('set.delete')}</Text>
              </Pressable>
            ) : null}
          </View>
        ))}
        {adding ? (
          <View style={{ gap: space.s, paddingTop: space.s }}>
            <Field label={t('set.personName')} value={newName} onChangeText={setNewName} autoFocus autoCapitalize="words" />
            <Button label={t('set.add')} onPress={addPerson} disabled={!newName.trim()} />
          </View>
        ) : (
          <LinkRow label={`+ ${t('set.addPerson')}`} onPress={() => requirePremium(() => setAdding(true))} />
        )}
      </Card>

      <SectionTitle>{t('set.language')}</SectionTitle>
      <Muted>{t('set.languageHint')}</Muted>
      <View style={styles.wrap}>
        {LANGS.map((l) => (
          <Chip key={l} label={LANGUAGE_LABELS[l]} selected={language === l} onPress={() => setLanguage(l)} />
        ))}
      </View>

      <Card style={{ gap: 0 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 56, gap: space.m }}>
          <Text style={{ fontSize: 16, color: colors.ink, flex: 1 }}>{t('set.aiConsent')}</Text>
          <Switch value={aiConsent} onValueChange={(v) => useStore.getState().setAiConsent(v)} trackColor={{ true: colors.accent }} />
        </View>
        {PRIVACY_URL ? <LinkRow label={t('set.privacy')} onPress={() => open(PRIVACY_URL)} /> : null}
        <LinkRow label={t('set.terms')} onPress={() => open(TERMS_URL)} />
        {SUPPORT_URL || SUPPORT_EMAIL ? (
          <LinkRow label={t('set.support')} onPress={() => open(SUPPORT_URL || `mailto:${SUPPORT_EMAIL}`)} />
        ) : null}
        <LinkRow
          label={t('set.restore')}
          onPress={async () => {
            const ok = await restore();
            Alert.alert(t('set.restore'), ok ? t('set.restored') : t('pay.nothing'));
          }}
        />
      </Card>

      <Muted style={{ fontSize: 13, lineHeight: 19 }}>{t('set.dataNote')}</Muted>
      <Button
        kind="danger"
        label={t('set.deleteAll')}
        onPress={() =>
          confirm(t('set.deleteAll'), t('set.deleteAllConfirm'), t('set.delete'), t('rep.cancel'), () => {
            useStore.getState().deleteAllData();
            router.replace('/onboarding');
          })
        }
      />
      <Muted style={{ textAlign: 'center', fontSize: 12 }}>{t('set.version', { v: Constants.expoConfig?.version ?? '1.0.0' })}</Muted>
    </Screen>
  );
}
