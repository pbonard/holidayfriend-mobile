import { axiosInstance } from '@/api/axios';
import { openSocket } from '@/api/socket';
import type { TurnResponse } from '@/types/call';

export async function getTurn(): Promise<TurnResponse> {
  const { data } = await axiosInstance.get('/chat/turn');
  return data;
}

// the socket of the call between two people. its id is theirs joined, the smaller first, so both come to the same
// call, from the web app too
export function openCallSocket(token: string, myId: string, otherId: string) {
  const callId = myId > otherId ? `${otherId}${myId}` : `${myId}${otherId}`;
  return openSocket(`/chat/call?id=${callId}`, token);
}
