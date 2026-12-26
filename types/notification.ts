// what POST /notification/register takes
export interface RegisterNotificationRequest {
  os: string;
  // firebase's token on android, expo's on ios
  devicePushToken: string;
}
