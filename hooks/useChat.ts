import { useCallback, useEffect, useMemo, useSyncExternalStore } from 'react';
import { AppState } from 'react-native';
import { useIsFocused } from 'expo-router';
import { useMutation, useQuery } from '@tanstack/react-query';
import { getAccessToken, NotLoggedInError } from '@/api/axios';
import {
  checkBlock,
  getRecentMessages,
  openMessagingSocket,
  reportUser,
  sendMessage,
} from '@/api/chat';
import queryClient from '@/api/queryClient';
import { queryKey } from '@/constants';
import { downloadMessagesMedia, getMedia } from '@/db/media';
import {
  getPending,
  restorePending,
  settlePending,
  subscribePending,
} from '@/db/pending';
import { useMyProfileBrief } from '@/hooks/useProfile';
import type { MessagingResponse, ChatPreview, MediaType } from '@/types/chat';
import { endSession } from '@/lib/session';
import { saveDraft } from '@/db/chatDraft';
import {
  getCursor,
  getDeviceId,
  getRooms,
  getChatRoomMessagesMap,
  loadEarlier,
  markRoomRead,
  openRoom,
  removeRoom,
  putMessages,
  saveSentMessage,
  subscribeChats,
  type Rooms,
} from '@/db/message';
import { PUSH_ENABLED } from '@/lib/notification';

// waits before opening the socket again after it closed: doubling from the first, up to the last
const RETRY_FIRST_MS = 1000;
const RETRY_MAX_MS = 30 * 1000;
const FIRST_CURSOR = '00000000-0000-7000-8000-000000000000';

// the person logged in, whose chats these are. their profile's id is their user id. undefined until it's loaded
export function useMyId() {
  return useMyProfileBrief().data?.id;
}

export function useChatConnection() {
  const myId = useMyId();

  useEffect(() => {
    if (!myId) return;
    const user = myId;
    // one's own messages the app closed on before chat answered: back in their chats as not sent
    void restorePending(user);
    let socket: WebSocket | null = null;
    let connecting = false;
    let stopped = false;
    let failures = 0;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;
    // a socket that closed without ever opening: the gateway may have turned its token away
    let staleToken = false;

    const receive = async (messages: MessagingResponse[], read = false) => {
      // their photos and videos, in the background
      downloadMessagesMedia(messages);
      // blocked or unblocked, here or on another device: the chat's menu asks again
      messages
        .filter(
          ({ contentType }) =>
            contentType === 'block' || contentType === 'unblock',
        )
        .forEach(({ roomId }) =>
          queryClient.invalidateQueries({
            queryKey: [queryKey.CHAT, queryKey.CHECK_BLOCK, roomId],
          }),
        );
      // kept, then one's own among them no longer pending: the message shows before its pending one goes
      try {
        await putMessages(user, messages, { moveCursor: true, read });
      } finally {
        await settlePending(user, messages);
      }
    };

    const catchUp = async () => {
      try {
        const cursor = await getCursor(user);
        const messages = await getRecentMessages(cursor ?? FIRST_CURSOR);
        if (!stopped) await receive(messages, cursor === null);
      } catch {
        // asked for again the next time it opens or the app comes back
      }
    };

    // the server pushes only to someone without a socket, and android keeps it open for a while in the background. so
    // it's closed there, and opened again as the app comes back
    const paused = () =>
      stopped || (PUSH_ENABLED && AppState.currentState === 'background');

    const connect = async () => {
      clearTimeout(retryTimer);
      if (paused() || socket || connecting) return;
      connecting = true;
      let opening: WebSocket;
      try {
        const token = await getAccessToken({ stale: staleToken });
        const deviceId = await getDeviceId();
        if (paused()) return;
        opening = openMessagingSocket(token, deviceId);
      } catch (error) {
        if (error instanceof NotLoggedInError) endSession();
        else retry();
        return;
      } finally {
        connecting = false;
      }
      socket = opening;
      let opened = false;
      opening.onopen = () => {
        opened = true;
        failures = 0;
        staleToken = false;
        void catchUp();
      };
      opening.onmessage = (event: MessageEvent) => {
        let message: MessagingResponse;
        try {
          message = JSON.parse(String(event.data)) as MessagingResponse;
        } catch {
          // chat writes its errors as plain text before closing
          return;
        }
        if (!stopped) receive([message]).catch(() => undefined);
      };
      opening.onclose = () => {
        if (socket === opening) socket = null;
        if (!opened) staleToken = true;
        retry();
      };
    };

    const retry = () => {
      if (stopped) return;
      clearTimeout(retryTimer);
      const wait = Math.min(RETRY_FIRST_MS * 2 ** failures, RETRY_MAX_MS);
      failures++;
      retryTimer = setTimeout(connect, wait);
    };

    // as the app comes back. a phone closes sockets of apps in the background: none, it's opened again without waiting,
    // and catches up as it opens. one that looks open may be dead all the same, so what arrived meanwhile is asked for
    // anyway
    const subscription = AppState.addEventListener('change', (state) => {
      if (PUSH_ENABLED && state === 'background') {
        socket?.close();
        socket = null;
        return;
      }
      if (state !== 'active') return;
      if (!socket) {
        failures = 0;
        void connect();
      } else if (socket.readyState === WebSocket.OPEN) {
        void catchUp();
      }
    });

    void connect();
    return () => {
      stopped = true;
      clearTimeout(retryTimer);
      subscription.remove();
      socket?.close();
      socket = null;
    };
  }, [myId]);
}

// the chats kept on this phone for the person logged in, their summaries. null until they're read
function useRooms(myId: string | undefined): Rooms | null {
  const getSnapshot = useCallback(() => (myId ? getRooms(myId) : null), [myId]);
  return useSyncExternalStore(subscribeChats, getSnapshot);
}

// the list of chats, the one with the newest message first. null until they're read
export function useChatPreviews(): ChatPreview[] | null {
  const myId = useMyId();
  const rooms = useRooms(myId);
  return useMemo(
    () =>
      rooms &&
      Object.entries(rooms)
        .map(([roomId, { last, lastFromOtherId, readId }]) => ({
          roomId,
          last,
          unread: lastFromOtherId > readId,
        }))
        .sort((a, b) => (a.last.id < b.last.id ? 1 : -1)),
    [rooms],
  );
}

// whether any chat has something unread, for the tab's badge
export function useHasUnreadChats() {
  return (useChatPreviews() ?? []).some(({ unread }) => unread);
}

export function useRoomMessages(roomId: string) {
  const myId = useMyId();
  const summary = useRooms(myId)?.[roomId];
  const messages = useSyncExternalStore(
    subscribeChats,
    getChatRoomMessagesMap,
    )[roomId];
  const lastId = summary?.last.id;
  const isFocused = useIsFocused();

  useEffect(() => {
    if (myId) void openRoom(myId, roomId);
  }, [myId, roomId]);

  // read while the chat is on screen and the app in front
  useEffect(() => {
    if (!myId || !lastId || !isFocused) return;
    const markRead = () => {
      if (AppState.currentState === 'active') void markRoomRead(myId, roomId);
    };
    markRead();
    const subscription = AppState.addEventListener('change', markRead);
    return () => subscription.remove();
  }, [myId, roomId, lastId, isFocused]);

  const showEarlier = useCallback(
    () => (myId ? loadEarlier(myId, roomId) : Promise.resolve()),
    [myId, roomId],
  );

  return {
    myId,
    messages: messages?.messages,
    hasEarlier: messages?.hasEarlier ?? false,
    loadEarlier: showEarlier,
    exists: Boolean(summary),
  };
}

// where a file of a message is on this phone, downloaded when it isn't here yet. undefined until it's there
export function useMediaUri(contentType: MediaType, filename: string) {
  const media = useQuery({
    queryKey: [queryKey.CHAT, queryKey.GET_MEDIA, contentType, filename],
    queryFn: () => getMedia(contentType, filename),
    // a file never changes under its name
    staleTime: Infinity,
  });
  return { uri: media.data, isError: media.isError };
}

// leaves the chat: chat drops it from the person's messages (the other person keeps theirs), and this phone does.
// inviting them again is how to come back
export function useLeaveChat(roomId: string) {
  const myId = useMyId();
  return useMutation({
    mutationFn: () =>
      sendMessage({
        toIdType: 'personal',
        toId: roomId,
        contentType: 'quit',
        contents: [],
        noPush: true,
      }),
    onSuccess: () => {
      if (!myId) return;
      void removeRoom(myId, roomId);
      // nothing to finish writing there
      saveDraft(myId, roomId, '');
    },
  });
}

// deletes messages for both people: a "delete" message for each, which chat relays to the other
// person's devices and one's own others. chat's answer is success: each goes from here as soon as its delete is
// answered (saveSentMessage), so when some fail, only those are left
export function useDeleteMessages(roomId: string) {
  const myId = useMyId();
  return useMutation({
    mutationFn: async (ids: string[]) => {
      const results = await Promise.allSettled(
        ids.map(async (messageId) => {
          const contents = [messageId];
          const { id } = await sendMessage({
            toIdType: 'personal',
            toId: roomId,
            contentType: 'delete',
            contents,
            noPush: true,
          });
          if (myId) {
            await saveSentMessage(myId, {
              id,
              roomId,
              fromId: myId,
              contentType: 'delete',
              contents,
            });
          }
        }),
      );
      const failed = results.filter(
        ({ status }) => status === 'rejected',
      ).length;
      if (failed === ids.length)
        throw new Error("Couldn't delete the messages.");
      if (failed > 0) throw new Error(`Couldn't delete ${failed} of them.`);
    },
  });
}

// a chat's own messages on their way, or not sent, shown at its end (db/pending)
export function usePendingMessages(roomId: string) {
  const getSnapshot = useCallback(() => getPending(roomId), [roomId]);
  return useSyncExternalStore(subscribePending, getSnapshot);
}

// whether the person logged in blocked the other person of the chat (chat's /chat/block/check)
export function useCheckBlock(roomId: string) {
  return useQuery({
    queryKey: [queryKey.CHAT, queryKey.CHECK_BLOCK, roomId],
    queryFn: () => checkBlock(roomId),
  });
}

// blocks or unblocks the other person of the chat: a "block" or "unblock" message, which chat hands
// to the person logged in alone. blocked, chat doesn't hand them their messages, and they aren't told. kept as soon
// as it's answered (saveSentMessage): its pill shows in the chat
export function useBlockChat(roomId: string) {
  const myId = useMyId();
  return useMutation({
    mutationFn: async (block: boolean) => {
      const contentType = block ? 'block' : 'unblock';
      const { id } = await sendMessage({
        toIdType: 'personal',
        toId: roomId,
        contentType,
        contents: [],
        noPush: true,
      });
      if (myId) {
        await saveSentMessage(myId, {
          id,
          roomId,
          fromId: myId,
          contentType,
          contents: [],
        });
      }
    },
    onSettled: () =>
      queryClient.invalidateQueries({
        queryKey: [queryKey.CHAT, queryKey.CHECK_BLOCK, roomId],
      }),
  });
}

// the socket's "block" message makes the menu ask again too (useChatConnection), here it's for when there's no socket
export function useReportUser(roomId: string) {
  return useMutation({
    mutationFn: () => reportUser(roomId),
    onSettled: () =>
      queryClient.invalidateQueries({
        queryKey: [queryKey.CHAT, queryKey.CHECK_BLOCK, roomId],
      }),
  });
}
