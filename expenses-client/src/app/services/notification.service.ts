import { Injectable, signal } from '@angular/core';

import {
  AppNotification,
  NotificationType,
} from '../models/app-notification';

@Injectable({
  providedIn: 'root',
})
export class NotificationService {
  private readonly currentNotification =
    signal<AppNotification | null>(null);

  readonly notification =
    this.currentNotification.asReadonly();

  private timeoutId: ReturnType<typeof setTimeout> | null =
    null;

  showSuccess(message: string): void {
    this.show(message, 'success', 4000);
  }

  showError(message: string): void {
    this.show(message, 'error', 7000);
  }

  clear(): void {
    if (this.timeoutId !== null) {
      clearTimeout(this.timeoutId);
      this.timeoutId = null;
    }

    this.currentNotification.set(null);
  }

  private show(
    message: string,
    type: NotificationType,
    duration: number,
  ): void {
    this.clear();

    this.currentNotification.set({
      message,
      type,
    });

    this.timeoutId = setTimeout(() => {
      this.currentNotification.set(null);
      this.timeoutId = null;
    }, duration);
  }
}