import { axiosInstance } from '@/api/axios';
import type { RegisterNotificationRequest } from '@/types/notification';

export async function registerNotification(
  request: RegisterNotificationRequest,
): Promise<void> {
  await axiosInstance.post('/notification/register', request);
}
