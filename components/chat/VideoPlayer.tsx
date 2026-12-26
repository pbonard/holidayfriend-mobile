import { useRef } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useVideoPlayer, VideoView } from 'expo-video';
import { MEDIA_SIZE } from '@/components/chat/MediaBox';
import { colors } from '@/constants';

// a video in a chat: its first frame, a tap plays it over the screen with the phone's own controls
export default function VideoPlayer({
  uri,
  onLongPress,
}: {
  uri: string;
  onLongPress?: () => void;
}) {
  const player = useVideoPlayer(uri);
  const viewRef = useRef<VideoView>(null);

  const open = async () => {
    await viewRef.current?.enterFullscreen();
    player.play();
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Play video"
      onPress={() => void open()}
      onLongPress={onLongPress}
    >
      <VideoView
        ref={viewRef}
        player={player}
        nativeControls={false}
        contentFit="cover"
        // android's default surface doesn't scroll or round its corners with the list
        surfaceType="textureView"
        pointerEvents="none"
        onFullscreenExit={() => player.pause()}
        style={styles.video}
      />
      <View pointerEvents="none" style={styles.overlay}>
        <View style={styles.play}>
          <Ionicons name="play" size={24} color={colors.TEXT} />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  video: {
    width: MEDIA_SIZE,
    height: MEDIA_SIZE,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: colors.CONTROL,
  },
  overlay: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  play: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 52,
    height: 52,
    paddingLeft: 3,
    borderRadius: 26,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
  },
});
