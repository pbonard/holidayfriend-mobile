import { create, type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { deleteSecure, getSecureAsync, setSecure } from '@/db/storage';
import { storageKey } from '@/constants';

export const API_HOST = process.env.EXPO_PUBLIC_API_URL;

// the refresh_token cookie the server sets is kept by the phone's own cookie store
export const axiosInstance = create({
  adapter: 'fetch',
  baseURL: `https://${API_HOST}`,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

export class NotLoggedInError extends Error {}

const REFRESH_URL = '/auth/refresh-token';
// the refresh's own answer when there is no cookie (400) or it is no longer valid (401), other failures say nothing
// about the session
const NOT_LOGGED_IN_STATUSES = [400, 401];

let refreshing: Promise<string> | null = null;

export function setAccessToken(token: string) {
  return setSecure(storageKey.ACCESS_TOKEN, token);
}

// logging out or deleting the account: the next request has to refresh, and with the cookie gone it fails as not
// logged in
export function clearAccessToken() {
  return deleteSecure(storageKey.ACCESS_TOKEN);
}

// requests failing at the same time wait for the same refresh
function refreshAccessToken() {
  refreshing ??= axiosInstance
    .post<{ accessToken: string }>(REFRESH_URL)
    .then(async ({ data }) => {
      await setAccessToken(data.accessToken);
      return data.accessToken;
    })
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

// the token for what axios doesn't send, the chat's WebSockets. refreshed first when there's none yet, or when stale:
// the gateway turned a WebSocket away with it, and a socket can't tell why, unlike a request's 401
export async function getAccessToken({ stale = false } = {}) {
  const kept = stale ? '' : await getSecureAsync(storageKey.ACCESS_TOKEN);
  return kept || refreshAccessToken();
}

// they don't take the token, and their 401 means a wrong code rather than an expired token
function isAuthRequest(url?: string) {
  return url?.startsWith('/auth/') ?? false;
}

axiosInstance.interceptors.request.use(async (config) => {
  if (!isAuthRequest(config.url)) {
    config.headers.Authorization = `Bearer ${await getAccessToken()}`;
  }
  return config;
});

axiosInstance.interceptors.response.use(
  undefined,
  async (error: AxiosError) => {
    const request = error.config as
      | (InternalAxiosRequestConfig & { retried?: boolean })
      | undefined;
    const status = error.response?.status ?? 0;
    if (request?.url === REFRESH_URL && NOT_LOGGED_IN_STATUSES.includes(status)) {
      return Promise.reject(new NotLoggedInError());
    }
    if (
      status === 401 &&
      request &&
      !request.retried &&
      !isAuthRequest(request.url)
    ) {
      request.retried = true;
      await clearAccessToken();
      return axiosInstance(request);
    }
    // the backend answers errors in plain text, the screens show it instead of axios's "Request failed with status
    // code"
    const message = error.response?.data;
    if (typeof message === 'string' && message.trim()) {
      return Promise.reject(new Error(message.trim()));
    }
    return Promise.reject(error);
  },
);
