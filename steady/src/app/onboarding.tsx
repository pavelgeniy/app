import { router } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { Button, Card, Chip, Field, Muted, Row, Screen, Subtitle, Title, styles } from '@/components/ui';
import { WEEKDAYS } from '@/lib/dates';
import { proteinGoal, waterGoal } from '@/lib/plan';
import { useStore } from '@/lib/store';
import { colors, space } from '@/lib/theme';
import { CONCERNS, MEDICATIONS, type Concern, type Frequency, type Medication } from '@/lib/types';

const STEPS = 7;

function num(s: string): number {
  const n = parseFloat(s.replace(',', '.'));
  return Number.isFinite(n) ? n : 0;
}

export default function Onboarding() {
  const setProfile = useStore((s) => s.setProfile);
  const addWeight = useStore((s) => s.addWeight);

  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [medication, setMedication] = useState<Medication | null>(null);
  const [dose, setDose] = useState('');
  const [frequency, setFrequency] = useState<Frequency>('weekly');
  const [weekday, setWeekday] = useState(new Date().getDay() + 1);
  const [weight, setWeight] = useState('');
  const [goal, setGoal] = useState('');
  const [feet, setFeet] = useState('');
  const [inches, setInches] = useState('');
  const [concerns, setConcerns] = useState<Concern[]>([]);

  const weightLb = num(weight);
  const goalLb = num(goal);
  const heightIn = num(feet) * 12 + num(inches);

  const canNext = [
    true,
    medication !== null,
    num(dose) > 0,
    true,
    weightLb > 50 && goalLb > 50 && heightIn > 40,
    true,
    true,
  ][step];

  function finish() {
    const now = new Date().toISOString();
    setProfile({
      name: name.trim(),
      medication: medication ?? 'Other',
      doseMg: num(dose),
      frequency,
      shotWeekday: weekday,
      startWeightLb: weightLb,
      goalWeightLb: goalLb,
      heightIn,
      concerns,
      proteinGoalG: proteinGoal(goalLb),
      waterGoalOz: waterGoal(weightLb),
      remindersOn: true,
      startedAt: now,
    });
    addWeight({ at: now, lb: weightLb });
    router.replace('/paywall');
  }

  const next = () => (step === STEPS - 1 ? finish() : setStep(step + 1));

  return (
    <Screen
      footer={
        <>
          <Button label={step === STEPS - 1 ? 'Continue' : step === 0 ? 'Get started' : 'Next'} onPress={next} disabled={!canNext} />
          {step > 0 ? <Button kind="secondary" label="Back" onPress={() => setStep(step - 1)} /> : null}
          <Muted style={{ textAlign: 'center', fontSize: 12 }}>Not medical advice. Always follow your healthcare provider.</Muted>
        </>
      }>
      <View style={{ height: 6, borderRadius: 3, backgroundColor: colors.accentSoft }}>
        <View style={{ width: `${((step + 1) / STEPS) * 100}%`, height: 6, borderRadius: 3, backgroundColor: colors.accent }} />
      </View>

      {step === 0 && (
        <>
          <Title>Your GLP-1 companion</Title>
          <Subtitle>Never miss a shot, keep your muscle with enough protein, and see your progress in one place.</Subtitle>
          <Field label="What should we call you?" value={name} onChangeText={setName} placeholder="First name (optional)" autoCapitalize="words" />
        </>
      )}

      {step === 1 && (
        <>
          <Title>Which medication do you take?</Title>
          <View style={styles.wrap}>
            {MEDICATIONS.map((m) => (
              <Chip key={m} label={m} selected={medication === m} onPress={() => setMedication(m)} />
            ))}
          </View>
        </>
      )}

      {step === 2 && (
        <>
          <Title>Your current dose</Title>
          <Subtitle>Enter the dose your provider prescribed. You can change it any time.</Subtitle>
          <Field label="Dose, mg" value={dose} onChangeText={setDose} keyboardType="decimal-pad" placeholder="e.g. 2.5" />
          <View style={styles.wrap}>
            <Chip label="Once a week" selected={frequency === 'weekly'} onPress={() => setFrequency('weekly')} />
            <Chip label="Every day" selected={frequency === 'daily'} onPress={() => setFrequency('daily')} />
          </View>
        </>
      )}

      {step === 3 && (
        <>
          <Title>{frequency === 'weekly' ? 'Which day is your shot day?' : 'Daily reminders'}</Title>
          {frequency === 'weekly' ? (
            <View style={styles.wrap}>
              {WEEKDAYS.map((d, i) => (
                <Chip key={d} label={d} selected={weekday === i + 1} onPress={() => setWeekday(i + 1)} />
              ))}
            </View>
          ) : (
            <Subtitle>We will remind you every morning at 9:00. You can turn reminders off in Profile.</Subtitle>
          )}
        </>
      )}

      {step === 4 && (
        <>
          <Title>About you</Title>
          <Field label="Current weight, lb" value={weight} onChangeText={setWeight} keyboardType="decimal-pad" placeholder="e.g. 210" />
          <Field label="Goal weight, lb" value={goal} onChangeText={setGoal} keyboardType="decimal-pad" placeholder="e.g. 165" />
          <View style={{ flexDirection: 'row', gap: space.m }}>
            <View style={{ flex: 1 }}>
              <Field label="Height, ft" value={feet} onChangeText={setFeet} keyboardType="number-pad" placeholder="5" />
            </View>
            <View style={{ flex: 1 }}>
              <Field label="in" value={inches} onChangeText={setInches} keyboardType="number-pad" placeholder="6" />
            </View>
          </View>
        </>
      )}

      {step === 5 && (
        <>
          <Title>What worries you most?</Title>
          <Subtitle>Pick any. We will focus your plan on it.</Subtitle>
          <View style={styles.wrap}>
            {CONCERNS.map((c) => (
              <Chip
                key={c}
                label={c}
                selected={concerns.includes(c)}
                onPress={() => setConcerns(concerns.includes(c) ? concerns.filter((x) => x !== c) : [...concerns, c])}
              />
            ))}
          </View>
        </>
      )}

      {step === 6 && (
        <>
          <Title>{name.trim() ? `Your plan is ready, ${name.trim()}` : 'Your plan is ready'}</Title>
          <Subtitle>Built around your {medication ?? 'medication'} schedule.</Subtitle>
          <Card>
            <Row label="Shot day" value={frequency === 'weekly' ? `Every ${WEEKDAYS[weekday - 1]}` : 'Every day'} />
            <Row label="Daily protein" value={`${proteinGoal(goalLb)} g`} />
            <Row label="Daily water" value={`${waterGoal(weightLb)} fl oz`} />
            <Row label="Goal weight" value={`${goalLb} lb`} />
          </Card>
          <View style={{ backgroundColor: colors.accentSoft, borderRadius: 16, padding: space.l }}>
            <Text style={{ color: colors.accentInk, fontSize: 14, lineHeight: 21 }}>
              Reminders on: the evening before and the morning of each shot, plus a weekly weigh-in.
            </Text>
          </View>
        </>
      )}
    </Screen>
  );
}
