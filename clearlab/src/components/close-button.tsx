import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { colors } from '@/lib/theme';

export function CloseButton({ label }: { label: string }) {
  return (
    <View style={{ alignItems: 'flex-end' }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
        style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: colors.line, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ fontSize: 18, color: colors.muted }}>✕</Text>
      </Pressable>
    </View>
  );
}
