export interface MessagingResponse {
  // uuid v7: also when it was sent, read with timeOfId. the ids of a chat sort as their times do
  id: string;
  // a personal chat's room is the other person, whoever sent the message
  roomId: string;
  fromId: string;
  contentType: string;
  contents: string[];
}

// a photo, a video, or a voice message ("audio"). the folder its files are in, and the content type of its message,
// whose contents are the files' names
export type MediaType = 'image' | 'video' | 'audio';

// a photo, video or recording on this phone, not sent yet
export interface LocalFile {
  uri: string;
  mimeType: string;
}

// one of POST /chat/messaging/presigned: a presigned POST to the storage for one file
export interface PresignedUpload {
  // the file's name, what the message's contents name it by
  filename: string;
  url: string;
  // the form's fields, sent before the file
  fields: Record<string, string>;
}

// what POST /chat/messaging/send takes
export interface SendMessageRequest {
  // always "personal": a chat starts from an accepted invite, between two people
  toIdType: 'personal';
  // the other person
  toId: string;
  contentType: string;
  contents: string[];
  // holidayfriend has no push notifications
  noPush: true;
}

// a chat's summary as this phone keeps it: what the list and the badge need, without its messages
export interface RoomSummary {
  // its newest message
  last: MessagingResponse;
  // the other person's newest message's id, '' when none
  lastFromOtherId: string;
  // the newest message read here, '' when none. it's unread while the other person's newest is after it
  readId: string;
}

// a chat in the list: its latest message, and whether there's something unread
export interface ChatPreview {
  roomId: string;
  last: MessagingResponse;
  unread: boolean;
}
