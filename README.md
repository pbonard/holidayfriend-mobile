# holidayfriend-mobile

The Holidayfriend app for iOS and Android: travelers and locals find each other through posts about a city, say hi, and chat. React Native with Expo, on the same backend as [holidayfriend-web](https://github.com/pbonard/holidayfriend-web).

## Before the first build

1. Install the dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env.local` and fill it in:

   | Variable | What it is |
   | --- | --- |
   | `EXPO_PUBLIC_API_URL` | The backend's host, without `https://` |
   | `EXPO_PUBLIC_GOOGLE_SIGN_IN_WEB_CLIENT_ID` | The **web** OAuth client id the backend checks Google tokens against |
   | `EXPO_PUBLIC_APPLE_SIGN_IN` | `true` shows Sign in with Apple on iOS, see below |

3. In the web client's Google Cloud project, add an iOS and an Android OAuth client for `com.xcecv.holidayfriend` (Android's needs the SHA-1 of the key that signs the build). Put their `GoogleService-Info.plist` and `google-services.json` in the root of this repository. Both are ignored by git, and the native build fails without them.

4. For EAS builds, link an Expo project. This writes its id to `app.json`:

   ```bash
   npx eas-cli init
   ```

### Sign in with Apple

A token made on an iPhone names the app's bundle id as its audience. The auth server has to accept `com.xcecv.holidayfriend` beside the web's id before `EXPO_PUBLIC_APPLE_SIGN_IN` is turned on. The App Store asks for it in an app that offers Google's.

## Run

Voice calls and Google sign-in are native code, so this needs a development build. Expo Go won't open it.

```bash
npm run ios
```

```bash
npm run android
```

## Check

```bash
npm run typecheck
```

```bash
npm run lint
```

## Where things are

| Folder | What's in it |
| --- | --- |
| `app` | The screens, routed by file (expo-router) |
| `components` | What the screens are made of |
| `hooks` | Queries and mutations (react-query), and other hooks |
| `api` | Requests to the backend, and the chat's socket |
| `db` | What's kept on the phone: messages (SQLite), files, drafts, tokens |
| `lib` | The session, the email login under way, voice calls (WebRTC) |

## Calls in the background

Phones cut the microphone of an app in the background unless it's recording. So a call also makes a small recording, deleted as it ends (`lib/callKeepAlive.ts`). Android shows a "Recording audio" notification meanwhile, and needs the notification permission for it.
