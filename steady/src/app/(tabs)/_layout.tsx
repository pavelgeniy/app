import { Redirect, router } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import { Text, View, type ColorValue } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { useStore } from '@/lib/store';
import { colors } from '@/lib/theme';

function Icon({ d, color, circle }: { d: string; color: ColorValue; circle?: boolean }) {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      {circle ? <Circle cx={12} cy={8} r={4} /> : null}
      <Path d={d} />
    </Svg>
  );
}

export default function TabsLayout() {
  const profile = useStore((s) => s.profile);
  const paywallSeen = useStore((s) => s.paywallSeen);
  if (!profile) return <Redirect href="/onboarding" />;
  if (!paywallSeen) return <Redirect href="/paywall" />;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.line },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Today', tabBarIcon: ({ color }) => <Icon color={color} d="M3 11l9-7 9 7v9H3z" /> }} />
      <Tabs.Screen name="log" options={{ title: 'Log', tabBarIcon: ({ color }) => <Icon color={color} d="M5 4h14v16H5zM9 8h6M9 12h6M9 16h4" /> }} />
      <Tabs.Screen
        name="add"
        options={{
          title: '',
          tabBarAccessibilityLabel: 'Add entry',
          tabBarIcon: () => (
            <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center', marginTop: 8 }}>
              <Text style={{ color: colors.white, fontSize: 28, lineHeight: 30, fontWeight: '500' }}>+</Text>
            </View>
          ),
        }}
        listeners={{
          tabPress: (e) => {
            e.preventDefault();
            router.push('/add');
          },
        }}
      />
      <Tabs.Screen name="progress" options={{ title: 'Progress', tabBarIcon: ({ color }) => <Icon color={color} d="M4 19l5-6 4 3 7-9" /> }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile', tabBarIcon: ({ color }) => <Icon color={color} circle d="M4 21c1-4 4-6 8-6s7 2 8 6" /> }} />
    </Tabs>
  );
}
