// the web app's palette (its styles/tokens.stylex.ts). always dark, whatever the phone's scheme
export const colors = {
  SURFACE: '#2e2c29',
  CONTROL: '#252422',
  BORDER: '#46433f',
  TEXT: '#f4efe8',
  MUTED: '#a9a49c',
  PLACEHOLDER: '#77726b',
  ACCENT: '#7a4030',
  ACCENT_PRESSED: '#8a4a38',
  LINK: '#e8a37c',
  DANGER: '#f07a6a',
  PAGE: '#1f1e1c',
  CARD: '#272624',
  CARD_BORDER: '#363431',
  INPUT: '#1b1a18',
  AVATAR: '#3d2a24',
  CREATE_CARD: '#2f221d',
  CREATE_CARD_BORDER: '#4a2f26',
} as const;

export const fonts = {
  SERIF: 'Newsreader_400Regular',
  SERIF_ITALIC: 'Newsreader_300Light_Italic',
} as const;

export const storageKey = {
  // secure store
  ACCESS_TOKEN: 'accessToken',
  DEVICE_ID: 'deviceId',
  // kv store
  LAST_EXPLORED: 'lastExplored',
  CHAT_DRAFT: 'chatDraft',
} as const;

export const START_OVER = 'Go back and enter your email again';

// a post's role as its cards say it
export const ROLE_LABELS = { local: 'Local', traveler: 'Traveler' } as const;

// long enough for anything typed in a chat
export const CHAT_MESSAGE_MAX = 2000;
export const VIDEO_MAX_SECONDS = 30;
// the storage's limit on an upload (my-server's presigned form)
export const FILE_MAX_BYTES = 1024 * 1024 * 1024;

// react query keys, [domain, query, ...arguments]: a whole domain can be refreshed with just its first part,
// e.g. invalidateQueries({ queryKey: [queryKey.POST] }) after writing a post
export const queryKey = {
  PROFILE: 'profile',
  GET_PROFILE_STATUS: 'getProfileStatus',
  GET_MY_PROFILE_BRIEF: 'getMyProfileBrief',
  GET_MY_PROFILE_FORM: 'getMyProfileForm',
  GET_PROFILE: 'getProfile',
  GET_PROFILE_BRIEF: 'getProfileBrief',
  POST: 'post',
  GET_CITY_POSTS: 'getCityPosts',
  GET_USER_POSTS: 'getUserPosts',
  GET_POST_DETAIL: 'getPostDetail',
  GET_RELATED_POSTS: 'getRelatedPosts',
  GET_RECOMMENDED_POSTS: 'getRecommendedPosts',
  GET_NOT_INTERESTED_POSTS: 'getNotInterestedPosts',
  INVITE: 'invite',
  GET_INVITES: 'getInvites',
  CHAT: 'chat',
  GET_MEDIA: 'getMedia',
  CHECK_BLOCK: 'checkBlock',
} as const;
