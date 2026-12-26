import type { ReactNode } from 'react';
import {
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { router } from 'expo-router';
import Avatar from '@/components/Avatar';
import ThemedText from '@/components/ThemedText';

interface PersonHeaderProps {
  userId: string;
  // '' when their profile is gone
  name: string;
  // a post's own page: a bigger circle and name
  large?: boolean;
  // the line under the name
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
}

// who someone is at the top of a card, opening their profile
export default function PersonHeader({
  userId,
  name,
  large = false,
  children,
  style,
}: PersonHeaderProps) {
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={`${name || 'Someone'}'s profile`}
      onPress={() =>
        router.push(
          { pathname: '/profile/[id]', params: { id: userId } },
          { dangerouslySingular: true },
        )
      }
      style={({ pressed }) => [
        styles.person,
        style,
        pressed && styles.pressed,
      ]}
    >
      <Avatar name={name} size={large ? 56 : 44} />
      <View style={styles.who}>
        <ThemedText style={[styles.name, large && styles.largeName]}>
          {name || 'Someone'}
        </ThemedText>
        {children}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  person: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  pressed: {
    opacity: 0.7,
  },
  who: {
    flexShrink: 1,
    gap: 1,
  },
  name: {
    fontWeight: '700',
  },
  largeName: {
    fontSize: 19,
  },
});
