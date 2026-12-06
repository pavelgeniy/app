import { router } from 'expo-router';
import { Pressable, Text } from 'react-native';

import { colors } from '@/lib/theme';

export function BackButton() {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Back"
      onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
      hitSlop={8}
      style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: colors.line, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontSize: 22, color: colors.ink, marginTop: -2 }}>‹</Text>
    </Pressable>
  );
}
