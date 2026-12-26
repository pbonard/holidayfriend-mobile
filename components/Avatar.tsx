import { StyleSheet, Text, View } from 'react-native';
import { colors } from '@/constants';

// the first letter of a name in a circle, in place of a photo
export default function Avatar({
  name,
  size = 44,
}: {
  name: string;
  size?: number;
}) {
  return (
    <View
      style={[
        styles.circle,
        { width: size, height: size, borderRadius: size / 2 },
      ]}
    >
      <Text style={[styles.initial, { fontSize: size * 0.39 }]}>
        {name.trim().charAt(0).toUpperCase() || '?'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.AVATAR,
  },
  initial: {
    fontWeight: '700',
    color: colors.LINK,
  },
});
