import { ScrollView, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import type { ImagePickerAsset } from 'expo-image-picker';
import IconButton from '@/components/IconButton';
import { colors } from '@/constants';

// the photos and videos picked, in a row that scrolls, each with an × to take it off
export default function MediaPreview({
  assets,
  onRemove,
}: {
  assets: ImagePickerAsset[];
  onRemove: (index: number) => void;
}) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
    >
      {assets.map(({ uri, type }, index) => (
        // the same one can be picked twice
        <View key={`${uri}-${index}`}>
          {type === 'video' ? (
            <View style={[styles.thumb, styles.video]}>
              <Ionicons name="videocam" size={26} color={colors.MUTED} />
            </View>
          ) : (
            <Image source={{ uri }} contentFit="cover" style={styles.thumb} />
          )}
          <IconButton
            icon="close"
            label={`Remove ${type === 'video' ? 'video' : 'photo'} ${index + 1}`}
            size={14}
            onPress={() => onRemove(index)}
            style={styles.remove}
          />
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: {
    gap: 8,
    padding: 10,
  },
  thumb: {
    width: 72,
    height: 72,
    borderRadius: 12,
  },
  video: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.SURFACE,
  },
  remove: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
  },
});
