export type NotificationType = 'success' | 'error';

export interface AppNotification {
  message: string;
  type: NotificationType;
}