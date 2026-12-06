import { ScrollView } from 'react-native';

import { Chip } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { space } from '@/lib/theme';

/** Horizontal chips to switch between family members; hidden when there is only one. */
export function PersonSwitcher() {
  const t = useT();
  const people = useStore((s) => s.people);
  const active = useStore((s) => s.activePersonId);
  const setActive = useStore((s) => s.setActivePerson);
  if (people.length < 2) return null;
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.s }}>
      {people.map((p) => (
        <Chip key={p.id} label={p.name || t('set.me')} selected={p.id === active} onPress={() => setActive(p.id)} />
      ))}
    </ScrollView>
  );
}
