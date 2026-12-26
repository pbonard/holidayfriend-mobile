import { API_HOST } from '@/api/axios';

// react native's WebSocket takes headers, which the standard one doesn't
declare const WebSocket: {
  prototype: WebSocket;
  new (
    url: string,
    protocols?: string | string[] | null,
    options?: { headers?: Record<string, string> } | null,
  ): WebSocket;
};

export function openSocket(
  path: string,
  token: string,
  headers: Record<string, string> = {},
) {
  return new WebSocket(`wss://${API_HOST}${path}`, undefined, {
    headers: { Authorization: `Bearer ${token}`, ...headers },
  });
}
