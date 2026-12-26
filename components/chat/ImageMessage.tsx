import MediaBox from '@/components/chat/MediaBox';
import Photo from '@/components/chat/Photo';
import { useMediaUri } from '@/hooks/useChat';

export default function ImageMessage({
  filename,
  onLongPress,
}: {
  filename: string;
  onLongPress?: () => void;
}) {
  const media = useMediaUri('image', filename);
  return media.uri ? (
    <Photo uri={media.uri} onLongPress={onLongPress} />
  ) : (
    <MediaBox text={media.isError ? 'Photo unavailable' : undefined} />
  );
}
