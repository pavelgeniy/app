import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View, type TextInputProps, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, flagColors, radius, space } from '@/lib/theme';
import type { Flag } from '@/lib/types';

export function Screen({ children, scroll = true, footer }: { children: ReactNode; scroll?: boolean; footer?: ReactNode }) {
  return (
    <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
      {scroll ? (
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.content, { flex: 1 }]}>{children}</View>
      )}
      {footer ? <View style={styles.footer}>{footer}</View> : null}
    </SafeAreaView>
  );
}

export function Title({ children }: { children: ReactNode }) {
  return <Text style={styles.title} accessibilityRole="header">{children}</Text>;
}

export function Subtitle({ children }: { children: ReactNode }) {
  return <Text style={styles.subtitle}>{children}</Text>;
}

export function Muted({ children, style }: { children: ReactNode; style?: object }) {
  return <Text style={[styles.muted, style]}>{children}</Text>;
}

export function Card({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

type ButtonProps = { label: string; onPress: () => void; kind?: 'primary' | 'secondary' | 'danger'; disabled?: boolean };

export function Button({ label, onPress, kind = 'primary', disabled }: ButtonProps) {
  const bg = kind === 'primary' ? colors.accent : colors.card;
  const fg = kind === 'primary' ? colors.white : kind === 'danger' ? colors.bad : colors.ink;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: bg, opacity: disabled ? 0.5 : pressed ? 0.85 : 1 },
        kind !== 'primary' && { borderWidth: 2, borderColor: colors.border },
      ]}>
      <Text style={[styles.buttonText, { color: fg }]}>{label}</Text>
    </Pressable>
  );
}

export function Chip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.chip, selected ? { backgroundColor: colors.ink, borderColor: colors.ink } : null]}>
      <Text style={[styles.chipText, selected ? { color: colors.white } : null]}>{label}</Text>
    </Pressable>
  );
}

export function Field({ label, ...props }: TextInputProps & { label: string }) {
  return (
    <View style={{ gap: space.s }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput placeholderTextColor="#7A8599" style={styles.input} accessibilityLabel={label} {...props} />
    </View>
  );
}

export function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

export function FlagPill({ flag, label }: { flag: Flag; label: string }) {
  const c = flagColors[flag];
  return (
    <View style={{ backgroundColor: c.bg, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3, alignSelf: 'flex-start' }}>
      <Text style={{ color: c.fg, fontSize: 13, fontWeight: '700' }}>{label}</Text>
    </View>
  );
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return <Text style={styles.section}>{children}</Text>;
}

/** A tappable row inside a card. */
export function LinkRow({ label, detail, onPress, danger }: { label: string; detail?: string; onPress: () => void; danger?: boolean }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.linkRow, pressed && { opacity: 0.6 }]}>
      <Text style={[styles.linkLabel, danger && { color: colors.bad }]}>{label}</Text>
      <Text style={styles.rowLabel}>{detail ?? '›'}</Text>
    </Pressable>
  );
}

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: space.xl, gap: space.l, paddingBottom: 40 },
  footer: { paddingHorizontal: space.xl, paddingBottom: space.xxl, paddingTop: space.s, gap: space.s, backgroundColor: colors.bg },
  title: { fontSize: 28, fontWeight: '700', color: colors.ink, letterSpacing: -0.3 },
  subtitle: { fontSize: 16, lineHeight: 23, color: colors.muted },
  muted: { fontSize: 14, color: colors.muted },
  card: { backgroundColor: colors.card, borderRadius: radius.card, padding: space.l, gap: space.m },
  button: { minHeight: 56, borderRadius: radius.button, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.l },
  buttonText: { fontSize: 17, fontWeight: '600' },
  chip: { minHeight: 44, paddingHorizontal: space.l, borderRadius: radius.pill, borderWidth: 2, borderColor: colors.border, backgroundColor: colors.card, justifyContent: 'center' },
  chipText: { fontSize: 15, fontWeight: '600', color: colors.ink },
  label: { fontSize: 15, fontWeight: '600', color: colors.ink },
  input: { minHeight: 52, borderRadius: radius.pill, borderWidth: 2, borderColor: colors.border, backgroundColor: colors.card, paddingHorizontal: space.l, fontSize: 17, color: colors.ink },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 32 },
  rowLabel: { fontSize: 15, color: colors.muted },
  rowValue: { fontSize: 17, fontWeight: '600', color: colors.ink },
  section: { fontSize: 13, fontWeight: '700', color: colors.muted, textTransform: 'uppercase', letterSpacing: 0.6, marginTop: space.s },
  linkRow: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  linkLabel: { fontSize: 17, color: colors.ink },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: space.s },
});
