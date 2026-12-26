import { Modal, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Image } from 'expo-image';
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDecay,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import IconButton from '@/components/IconButton';

const MAX_SCALE = 10;
const DOUBLE_TAP_SCALE = 2.5;

const AnimatedImage = Animated.createAnimatedComponent(Image);

// a photo over the whole screen. null closes it
export default function ImageModal({
  uri,
  onClose,
}: {
  uri: string | null;
  onClose: () => void;
}) {
  return (
    <Modal
      visible={uri !== null}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      {uri && <ZoomableImage uri={uri} onClose={onClose} />}
    </Modal>
  );
}

// inside the modal, so it's back at its own size each time it opens
function ZoomableImage({ uri, onClose }: { uri: string; onClose: () => void }) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const scale = useSharedValue(1);
  const savedScale = useSharedValue(1);
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const savedX = useSharedValue(0);
  const savedY = useSharedValue(0);

  // how far it can be moved before its edge comes inside the screen's
  const limit = (size: number, atScale: number) => {
    'worklet';
    return (size * Math.max(atScale - 1, 0)) / 2;
  };
  const clamp = (value: number, max: number) => {
    'worklet';
    return Math.max(-max, Math.min(value, max));
  };

  const pinch = Gesture.Pinch()
    .onStart(() => {
      savedScale.value = scale.value;
    })
    .onUpdate((event) => {
      scale.value = Math.min(
        Math.max(savedScale.value * event.scale, 0.5),
        MAX_SCALE,
      );
    })
    .onEnd(() => {
      const settled = Math.max(scale.value, 1);
      scale.value = withTiming(settled);
      x.value = withTiming(clamp(x.value, limit(width, settled)));
      y.value = withTiming(clamp(y.value, limit(height, settled)));
    });

  const pan = Gesture.Pan()
    .onStart(() => {
      savedX.value = x.value;
      savedY.value = y.value;
    })
    .onUpdate((event) => {
      x.value = clamp(
        savedX.value + event.translationX,
        limit(width, scale.value),
      );
      y.value = clamp(
        savedY.value + event.translationY,
        limit(height, scale.value),
      );
    })
    .onEnd((event) => {
      if (scale.value <= 1) return;
      const maxX = limit(width, scale.value);
      const maxY = limit(height, scale.value);
      x.value = withDecay({ velocity: event.velocityX, clamp: [-maxX, maxX] });
      y.value = withDecay({ velocity: event.velocityY, clamp: [-maxY, maxY] });
    });

  const doubleTap = Gesture.Tap()
    .numberOfTaps(2)
    .onEnd(() => {
      scale.value = withTiming(scale.value > 1 ? 1 : DOUBLE_TAP_SCALE);
      x.value = withTiming(0);
      y.value = withTiming(0);
    });

  const imageStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: x.value },
      { translateY: y.value },
      { scale: scale.value },
    ],
  }));

  return (
    <GestureHandlerRootView style={styles.screen}>
      <GestureDetector gesture={Gesture.Simultaneous(pinch, pan, doubleTap)}>
        <View style={styles.area}>
          <AnimatedImage
            accessibilityLabel="Photo"
            source={{ uri }}
            contentFit="contain"
            style={[styles.image, imageStyle]}
          />
        </View>
      </GestureDetector>
      <IconButton
        icon="close"
        label="Close photo"
        size={26}
        onPress={onClose}
        style={[styles.close, { top: insets.top + 8 }]}
      />
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.94)',
  },
  area: {
    flex: 1,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  close: {
    position: 'absolute',
    right: 14,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
});
