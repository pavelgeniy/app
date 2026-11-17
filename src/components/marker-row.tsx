import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { FlagPill } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { rangeText } from '@/lib/markers';
import { colors, space } from '@/lib/theme';
import type { Marker } from '@/lib/types';

/** One lab value; tap to expand the plain-language explanation. */
export function MarkerRow({ m, onOpenTrend }: { m: Marker; onOpenTrend?: () => void }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const range = rangeText(m);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ expanded: open }}
      onPress={() => setOpen(!open)}
      style={{ paddingVertical: space.m, borderBottomWidth: 1, borderBottomColor: colors.line, gap: space.s }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: space.m }}>
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={{ fontSize: 16, fontWeight: '600', color: colors.ink }}>{m.name}</Text>
          {range ? <Text style={{ fontSize: 13, color: colors.muted }}>{t('rep.range', { range: `${range}${m.unit ? ` ${m.unit}` : ''}` })}</Text> : null}
        </View>
        <View style={{ alignItems: 'flex-end', gap: 4 }}>
          <Text style={{ fontSize: 18, fontWeight: '700', color: colors.ink }}>
            {m.valueText}
            {m.unit ? <Text style={{ fontSize: 13, fontWeight: '400', color: colors.muted }}>{` ${m.unit}`}</Text> : null}
          </Text>
          <FlagPill flag={m.flag} label={t(`flag.${m.flag}`)} />
        </View>
      </View>
      {open && m.explanation ? <Text style={{ fontSize: 15, lineHeight: 22, color: colors.ink }}>{m.explanation}</Text> : null}
      {open && onOpenTrend ? (
        <Pressable accessibilityRole="link" onPress={onOpenTrend} hitSlop={8} style={{ minHeight: 36, justifyContent: 'center' }}>
          <Text style={{ color: colors.accent, fontWeight: '600', fontSize: 15 }}>{t('tr.history')} ›</Text>
        </Pressable>
      ) : null}
    </Pressable>
  );
}
