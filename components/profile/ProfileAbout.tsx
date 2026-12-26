import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Card from '@/components/Card';
import ThemedText from '@/components/ThemedText';
import { colors } from '@/constants';
import { PROMPTS } from '@/constants/prompts';
import type { Profile } from '@/types/profile';

// what they wrote about themselves, only the prompts they answered. nothing when they wrote nothing
export default function ProfileAbout({ profile }: { profile: Profile }) {
  const aboutMe = profile.aboutMe.trim();
  const answered = PROMPTS.filter(({ name }) => profile[name].trim());
  if (!aboutMe && answered.length === 0) return null;

  return (
    <Card>
      <ThemedText accessibilityRole="header" style={styles.heading}>
        About me
      </ThemedText>
      {aboutMe !== '' && (
        <ThemedText style={styles.aboutMe}>{aboutMe}</ThemedText>
      )}
      {answered.length > 0 && (
        <View style={styles.prompts}>
          {answered.map(({ name, label, icon }) => (
            <View key={name} style={styles.prompt}>
              <Ionicons name={icon} size={21} color={colors.MUTED} />
              <ThemedText style={styles.label}>
                {label}:{' '}
                <ThemedText style={styles.answer}>{profile[name]}</ThemedText>
              </ThemedText>
            </View>
          ))}
        </View>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  heading: {
    fontSize: 20,
    fontWeight: '700',
  },
  aboutMe: {
    marginTop: 10,
    lineHeight: 25,
  },
  prompts: {
    marginTop: 12,
    marginBottom: -12,
  },
  prompt: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    minHeight: 56,
    paddingVertical: 9,
    borderTopWidth: 1,
    borderColor: colors.CARD_BORDER,
  },
  label: {
    flex: 1,
    fontSize: 15,
    lineHeight: 21,
    color: colors.MUTED,
  },
  answer: {
    fontSize: 15,
    fontWeight: '700',
  },
});
