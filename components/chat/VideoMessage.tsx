import MediaBox from '@/components/chat/MediaBox';
import VideoPlayer from '@/components/chat/VideoPlayer';
import { useMediaUri } from '@/hooks/useChat';

export default function VideoMessage({
  filename,
  onLongPress,
}: {
  filename: string;
  onLongPress?: () => void;
}) {
  const media = useMediaUri('video', filename);
  return media.uri ? (
    <VideoPlayer uri={media.uri} onLongPress={onLongPress} />
  ) : (
    <MediaBox text={media.isError ? 'Video unavailable' : undefined} />
  );
}
