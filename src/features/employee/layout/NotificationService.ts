// services/NotificationService.ts
// import { HubConnection, HubConnectionBuilder, LogLevel } from '@microsoft/signalr';
import { HubConnection, HubConnectionBuilder, LogLevel, HubConnectionState } from '@microsoft/signalr';


export interface Notification {
  id: number;
  isSeen: boolean;
  title: string;
  description: string;
}

interface ServiceCallbacks {
  onNotification?: (notification: Notification) => void;
  onStatusChange?: (status: string) => void;
  onConnect?: () => void;
  onDisconnect?: () => void;
}

class NotificationService {
  private connection: HubConnection | null = null;
  private callbacks: ServiceCallbacks[] = [];
  private reconnectTimeout: NodeJS.Timeout | null = null;
  private isConnecting = false;
  private userId: number = 1073;

  async connect(userId?: number) {
    this.userId = userId || this.userId;

    if (this.isConnecting || this.connection?.state === HubConnectionState.Connected) {
      return;
    }

    try {
      this.isConnecting = true;
      this.notifyStatus('🔄 اتصال...');

      this.connection = new HubConnectionBuilder()
        .withUrl('http://109.230.206.175:1013/userNotificationHub', {
          withCredentials: false
        })
        .withAutomaticReconnect([0, 2000, 10000, 30000])
        .configureLogging(LogLevel.Information)
        .build();

      // Events
      this.connection.on('ReceiveNotification', (notification: Notification) => {
        this.callbacks.forEach(cb => cb.onNotification?.(notification));
        this.notifyStatus(`🔔 جدید: ${notification.title}`);
        this.playSound();
      });

      this.connection.onclose(() => {
        this.notifyStatus('🔌 قطع');
        this.connection = null;
        this.scheduleReconnect();
      });

      this.connection.onreconnecting(() => this.notifyStatus('🔄 وصل مجدد...'));
      this.connection.onreconnected(() => {
        this.notifyStatus('🔗 متصل ✅');
        this.callbacks.forEach(cb => cb.onConnect?.());
      });

      await this.connection.start();
      console.log('✅ SignalR متصل:', this.connection.connectionId);

      await this.connection.invoke('RegisterUser', this.userId.toString());
      this.notifyStatus('🔗 متصل ✅');
      this.callbacks.forEach(cb => cb.onConnect?.());

    } catch (error) {
      console.error('خطای اتصال:', error);
      this.notifyStatus(`❌ خطا: ${error}`);
      this.isConnecting = false;
    }
  }

  disconnect() {
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }

    this.connection?.stop().then(() => {
      this.connection = null;
      this.notifyStatus('🔌 قطع دستی');
      this.callbacks.forEach(cb => cb.onDisconnect?.());
    });
  }

  subscribe(callbacks: ServiceCallbacks) {
    this.callbacks.push(callbacks);
    return () => {
      this.callbacks = this.callbacks.filter(cb => cb !== callbacks);
    };
  }

  private notifyStatus(status: string) {
    this.callbacks.forEach(cb => cb.onStatusChange?.(status));
  }

  private playSound() {
    const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBj+a2/LDciUFLIHO8tiJNwgZaLvt559N');
    audio.volume = 0.3;
    audio.play().catch(() => { });
  }

  private scheduleReconnect() {
    if (this.reconnectTimeout) return;

    this.reconnectTimeout = setTimeout(() => {
      this.connect();
    }, 5000);
  }

  getStatus() {
    return this.connection?.state === HubConnectionState.Connected ? 'متصل' : 'قطع';
  }

}

export const notificationService = new NotificationService();