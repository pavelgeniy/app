import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Button, Card, Chip, Field, Screen, Subtitle, Title, styles } from '@/components/ui';
import { LANGS, LANGUAGE_LABELS, useT } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { colors, space } from '@/lib/theme';

const STEPS = 3;

export default function Onboarding() {
  const t = useT();
  const language = useStore((s) => s.language);
  const setLanguage = useStore((s) => s.setLanguage);
  const finishOnboarding = useStore((s) => s.finishOnboarding);
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [agreed, setAgreed] = useState(false);

  function next() {
    if (step < STEPS - 1) return setStep(step + 1);
    finishOnboarding(name);
    router.replace('/paywall');
  }

  return (
    <Screen
      footer={
        <>
          <Button
            label={step === 0 ? t('onb.start') : step === STEPS - 1 ? t('onb.continue') : t('onb.next')}
            onPress={next}
            disabled={step === STEPS - 1 && !agreed}
          />
          {step > 0 ? <Button kind="secondary" label={t('onb.back')} onPress={() => setStep(step - 1)} /> : null}
        </>
      }>
      <View style={{ height: 6, borderRadius: 3, backgroundColor: colors.accentSoft }}>
        <View style={{ width: `${((step + 1) / STEPS) * 100}%`, height: 6, borderRadius: 3, backgroundColor: colors.accent }} />
      </View>

      {step === 0 && (
        <>
          <Hero />
          <Title>{t('onb.title')}</Title>
          <Subtitle>{t('onb.subtitle')}</Subtitle>
          <Text style={styles.label}>{t('onb.language')}</Text>
          <View style={styles.wrap}>
            {LANGS.map((l) => (
              <Chip key={l} label={LANGUAGE_LABELS[l]} selected={language === l} onPress={() => setLanguage(l)} />
            ))}
          </View>
        </>
      )}

      {step === 1 && (
        <>
          <Title>{t('onb.how.title')}</Title>
          {(['onb.how.1', 'onb.how.2', 'onb.how.3'] as const).map((k, i) => (
            <Card key={k} style={{ flexDirection: 'row', alignItems: 'center', gap: space.l }}>
              <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.accentSoft, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ color: colors.accent, fontWeight: '700', fontSize: 18 }}>{i + 1}</Text>
              </View>
              <Text style={{ flex: 1, fontSize: 17, lineHeight: 24, color: colors.ink }}>{t(k)}</Text>
            </Card>
          ))}
        </>
      )}

      {step === 2 && (
        <>
          <Title>{t('onb.safety.title')}</Title>
          <Card>
            <Text style={{ fontSize: 16, lineHeight: 24, color: colors.ink }}>{t('onb.safety.text')}</Text>
            <Pressable
              accessibilityRole="checkbox"
              accessibilityState={{ checked: agreed }}
              onPress={() => setAgreed(!agreed)}
              style={{ flexDirection: 'row', alignItems: 'center', gap: space.m, minHeight: 44 }}>
              <View
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 8,
                  borderWidth: 2,
                  borderColor: agreed ? colors.accent : colors.border,
                  backgroundColor: agreed ? colors.accent : colors.card,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                {agreed ? <Text style={{ color: colors.white, fontWeight: '700' }}>✓</Text> : null}
              </View>
              <Text style={{ fontSize: 17, fontWeight: '600', color: colors.ink }}>{t('onb.safety.agree')}</Text>
            </Pressable>
          </Card>
          <Field label={t('onb.name')} value={name} onChangeText={setName} placeholder={t('onb.name.placeholder')} autoCapitalize="words" />
        </>
      )}
    </Screen>
  );
}

/** A small illustration of a lab report with values marked in and out of range. */
function Hero() {
  const rows: [string, string, string][] = [
    ['Hemoglobin', '13.8', colors.good],
    ['LDL', '162', colors.warn],
    ['Vitamin D', '18', colors.warn],
    ['TSH', '2.1', colors.good],
  ];
  return (
    <Card style={{ gap: space.s }}>
      {rows.map(([n, v, c]) => (
        <View key={n} style={{ flexDirection: 'row', alignItems: 'center', gap: space.m }}>
          <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: c }} />
          <Text style={{ flex: 1, fontSize: 15, color: colors.muted }}>{n}</Text>
          <Text style={{ fontSize: 17, fontWeight: '700', color: colors.ink }}>{v}</Text>
        </View>
      ))}
    </Card>
  );
}
