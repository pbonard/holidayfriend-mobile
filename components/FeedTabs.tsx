import { Pressable, ScrollView, StyleSheet } from 'react-native';
import ThemedText from '@/components/ThemedText';
import { colors } from '@/constants';
import type { PostRole } from '@/types/post';

// what the explore screen shows of a city: the posts for the viewer, or everyone's, locals' or travelers', newest
// first
export type FeedTab = 'for-you' | 'all' | PostRole;

const TABS: { value: FeedTab; label: string }[] = [
  { value: 'for-you', label: 'For you' },
  { value: 'all', label: 'All posts' },
  { value: 'local', label: 'Locals' },
  { value: 'traveler', label: 'Travelers' },
];

export default function FeedTabs({
  tab,
  onChange,
}: {
  tab: FeedTab;
  onChange: (tab: FeedTab) => void;
}) {
  return (
    <ScrollView
      horizontal
      accessibilityRole="tablist"
      showsHorizontalScrollIndicator={false}
      style={styles.scroller}
      contentContainerStyle={styles.tabs}
    >
      {TABS.map(({ value, label }) => (
        <Pressable
          key={value}
          accessibilityRole="tab"
          accessibilityState={{ selected: value === tab }}
          onPress={() => onChange(value)}
          style={[styles.tab, value === tab && styles.selected]}
        >
          <ThemedText style={styles.label}>{label}</ThemedText>
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  // to the edges of the screen, out of the list's padding
  scroller: {
    marginHorizontal: -16,
  },
  tabs: {
    gap: 8,
    paddingHorizontal: 16,
  },
  tab: {
    justifyContent: 'center',
    height: 42,
    paddingHorizontal: 18,
    borderWidth: 1,
    borderColor: colors.BORDER,
    borderRadius: 21,
  },
  selected: {
    borderColor: colors.ACCENT,
    backgroundColor: colors.ACCENT,
  },
  label: {
    fontWeight: '600',
  },
});
