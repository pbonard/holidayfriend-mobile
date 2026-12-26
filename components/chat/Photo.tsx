import { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import ImageModal from '@/components/ImageModal';
import { MEDIA_SIZE } from '@/components/chat/MediaBox';
import { colors } from '@/constants';

// a photo in a chat, whole and at its own shape. a tap opens it over the screen
export default function Photo({
  uri,
  onLongPress,
}: {
  uri: string;
  onLongPress?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [ratio, setRatio] = useState(1);
  return (
    <>
      <Pressable
        accessibilityRole="imagebutton"
        accessibilityLabel="Open photo"
        onPress={() => setOpen(true)}
        onLongPress={onLongPress}
      >
        <Image
          source={{ uri }}
          contentFit="cover"
          onLoad={({ source: { width, height } }) => {
            // a very long or wide one is cut, whole once it's opened
            if (width > 0 && height > 0) {
              setRatio(Math.min(Math.max(width / height, 0.6), 1.8));
            }
          }}
          style={[styles.photo, { aspectRatio: ratio }]}
        />
      </Pressable>
      <ImageModal uri={open ? uri : null} onClose={() => setOpen(false)} />
    </>
  );
}

const styles = StyleSheet.create({
  photo: {
    width: MEDIA_SIZE,
    borderRadius: 14,
    backgroundColor: colors.CONTROL,
  },
});
