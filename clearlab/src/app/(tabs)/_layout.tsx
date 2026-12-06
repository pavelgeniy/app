import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import type { ColorValue } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { useT } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { colors } from '@/lib/theme';

function Icon({ d, color }: { d: string; color: ColorValue }) {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <Path d={d} />
    </Svg>
  );
}

export default function TabsLayout() {
  const t = useT();
  const onboarded = useStore((s) => s.onboarded);
  const paywallSeen = useStore((s) => s.paywallSeen);
  if (!onboarded) return <Redirect href="/onboarding" />;
  if (!paywallSeen) return <Redirect href="/paywall" />;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.line },
      }}>
      <Tabs.Screen
        name="index"
        options={{ title: t('tab.results'), tabBarIcon: ({ color }) => <Icon color={color} d="M9 3h6v4H9zM6 5H5v16h14V5h-1M8 12h8M8 16h5" /> }}
      />
      <Tabs.Screen name="trends" options={{ title: t('tab.trends'), tabBarIcon: ({ color }) => <Icon color={color} d="M4 19l5-6 4 3 7-9" /> }} />
      <Tabs.Screen
        name="settings"
        options={{
          title: t('tab.settings'),
          tabBarIcon: ({ color }) => <Icon color={color} d="M12 15a3 3 0 100-6 3 3 0 000 6zM19 12l2-1-1-3-2 .2-1.3-1.3L17 5l-3-1-1 2h-2L10 4 7 5l.3 2-1.3 1.3L4 8l-1 3 2 1v1l-2 1 1 3 2-.2 1.3 1.3L7 19l3 1 1-2h2l1 2 3-1-.3-2 1.3-1.3 2 .3 1-3-2-1z" />,
        }}
      />
    </Tabs>
  );
}
