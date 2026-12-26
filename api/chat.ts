import { File, UploadTask, UploadType } from 'expo-file-system';
import { axiosInstance } from '@/api/axios';
import { openSocket } from '@/api/socket';
import type { IdInterface } from '@/types/common';
import type {
  LocalFile,
  MediaType,
  MessagingResponse,
  PresignedUpload,
  SendMessageRequest,
} from '@/types/chat';

export async function getRecentMessages(
  cursor: string,
): Promise<MessagingResponse[]> {
  const { data } = await axiosInstance.get<MessagingResponse[] | null>(
    '/chat/messaging/recent',
    { params: { cursor } },
  );
  return data ?? [];
}

export async function getRoomHistory(params: {
  roomId: string;
  cursor?: string;
}): Promise<MessagingResponse[]> {
  const { data } = await axiosInstance.get<MessagingResponse[] | null>(
    '/chat/messaging/history',
    { params },
  );
  return data ?? [];
}

// the message's id. it comes back on the socket too, to every device of both people
export async function sendMessage(
  request: SendMessageRequest,
): Promise<{ id: string }> {
  const { data } = await axiosInstance.post('/chat/messaging/send', request);
  return data;
}

// the socket the messages arrive on, as they're sent
export function openMessagingSocket(token: string, deviceId: string) {
  return openSocket('/chat/messaging/connect', token, {
    'Device-Id': deviceId,
  });
}

// where to upload n files of a type, one each: a presigned POST to the storage, and the name the message names it by
export async function generatePresignedURL(body: {
  contentType: MediaType;
  n: number;
}): Promise<PresignedUpload[]> {
  const { data } = await axiosInstance.post('/chat/messaging/presigned', body);
  return data;
}

// the file, straight to the storage with the presigned form: the fields go first and the file last, as S3 wants. no
// token, the storage checks the form's signature
export async function uploadToStorage(
  { url, fields }: PresignedUpload,
  { uri, mimeType }: LocalFile,
  onProgress: (sent: number, total: number) => void,
) {
  const task = new UploadTask(new File(uri), url, {
    httpMethod: 'POST',
    uploadType: UploadType.MULTIPART,
    fieldName: 'file',
    mimeType,
    parameters: { ...fields, 'Content-Type': mimeType },
    sessionType: 'foreground',
    onProgress: ({ bytesSent, totalBytes }) => onProgress(bytesSent, totalBytes),
  });
  const { status } = await task.uploadAsync();
  if (status < 200 || status >= 300) {
    throw new Error(`Couldn't upload the file (${status})`);
  }
}

// a link to a file of a message, for an hour. only for who the message was to or from
export async function getSignedURL(params: {
  contentType: MediaType;
  filename: string;
}): Promise<{ url: string }> {
  const { data } = await axiosInstance.get('/chat/messaging/signed', {
    params,
  });
  return data;
}

// whether the person logged in blocked them: chat then doesn't hand them their messages
export async function checkBlock(id: string): Promise<{ didBlock: boolean }> {
  const { data } = await axiosInstance.get('/chat/block/check', {
    params: { id },
  });
  return data;
}

// reports a person and blocks them: the block comes back on the socket as a "block" message
export async function reportUser(id: string): Promise<void> {
  const request: IdInterface = { id };
  await axiosInstance.post('/chat/report/user', request);
}
