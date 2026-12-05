// src/features/admin/pages/voip/services/voipHubService.ts
import {
  HubConnection,
  HubConnectionBuilder,
  LogLevel,
} from "@microsoft/signalr";

import localStorageUtils from "@/shared/lib/utils/localStorage";

const envHubUrl: string | undefined =
  import.meta.env.VITE_REACT_APP_VOIP_HUB_URL;

/** کلید ذخیره آدرس هاب در صفحه «تنظیمات VoIP» */
export const VOIP_HUB_URL_KEY = "voipHubUrl";

const readStoredHubUrl = (): string => {
  const stored = localStorageUtils.getItem(VOIP_HUB_URL_KEY);
  return typeof stored === "string" ? stored.trim() : "";
};

export const saveHubUrlOverride = (url: string): void => {
  localStorageUtils.setItem(VOIP_HUB_URL_KEY, url.trim());
};

export const clearHubUrlOverride = (): void => {
  localStorageUtils.removeItem(VOIP_HUB_URL_KEY);
};

/**
 * آدرس هاب تماس. اولویت: تنظیم ذخیره‌شده در پنل، سپس متغیر محیطی و در نهایت آدرس سرور اصلی.
 */
export const resolveHubUrl = (): string => {
  const storedHubUrl = readStoredHubUrl();
  if (storedHubUrl) return storedHubUrl;

  if (envHubUrl) return envHubUrl;

  const baseUrl: string =
    import.meta.env.VITE_REACT_APP_BASE_URL ||
    import.meta.env.VITE_REACT_APP_API_BASE_URL ||
    "";

  return `${baseUrl.replace(/\/+$/, "")}/callhub`;
};

class VoipHubService {
  private connection: HubConnection | null = null;
  private startPromise: Promise<HubConnection | null> | null = null;
  private stopTimer: ReturnType<typeof setTimeout> | null = null;

  public async startConnection(): Promise<HubConnection | null> {
    // اگر از قبل متصل است، همان را برگردان
    if (this.connection && this.connection.state === "Connected") {
      return this.connection;
    }

    // اگر در حال شروع است، همان Promise را برگردان تا اتصال تکراری ساخته نشود
    if (this.startPromise) return this.startPromise;

    this.startPromise = this.createConnection();

    try {
      return await this.startPromise;
    } finally {
      this.startPromise = null;
    }
  }

  private async createConnection(): Promise<HubConnection | null> {
    try {
      if (this.connection) {
        await this.connection.stop().catch(() => undefined);
        this.connection = null;
      }

      const newConnection = new HubConnectionBuilder()
        .withUrl(resolveHubUrl(), { withCredentials: false })
        .configureLogging(LogLevel.Information)
        .withAutomaticReconnect([0, 2000, 5000, 10000, 30000])
        .build();

      await newConnection.start();
      this.connection = newConnection;
      console.log("✅ اتصال به Call Hub برقرار شد.");
      return newConnection;
    } catch (err) {
      console.error("❌ خطا در اتصال به Call Hub:", err);
      return null;
    }
  }

  public async registerExtension(
    tenantSecretKey: string,
    employeeId: number,
  ): Promise<boolean> {
    if (!this.connection) return false;
    try {
      await this.connection.invoke(
        "RegisterExtension",
        tenantSecretKey,
        employeeId,
      );
      console.log(`📞 داخلی ${employeeId} با موفقیت در هاب ثبت شد.`);
      return true;
    } catch (err) {
      console.error("❌ خطا در ثبت داخلی:", err);
      return false;
    }
  }

  public async unregisterExtension(
    tenantSecretKey: string,
    employeeId: number,
  ): Promise<boolean> {
    if (!this.connection) return false;
    try {
      await this.connection.invoke(
        "UnregisterExtension",
        tenantSecretKey,
        employeeId,
      );
      console.log(`📴 داخلی ${employeeId} از هاب حذف شد.`);
      return true;
    } catch (err) {
      console.error("❌ خطا در لغو ثبت داخلی:", err);
      return false;
    }
  }

  /** لغو توقف زمان‌بندی‌شده (وقتی مالکی دوباره متصل می‌شود) */
  public cancelScheduledStop(): void {
    if (this.stopTimer) {
      clearTimeout(this.stopTimer);
      this.stopTimer = null;
    }
  }

  /**
   * توقف با تأخیر؛ برای جلوگیری از قطع/وصل پشت‌سرهم در ریمونت‌های سریع (StrictMode)
   */
  public scheduleStop(delay = 1500): void {
    this.cancelScheduledStop();
    this.stopTimer = setTimeout(() => {
      this.stopTimer = null;
      void this.stopConnection();
    }, delay);
  }

  public async stopConnection(): Promise<void> {
    this.cancelScheduledStop();
    if (this.connection) {
      await this.connection.stop().catch(() => undefined);
      this.connection = null;
      console.log("🛑 اتصال به Call Hub قطع شد.");
    }
  }

  public getConnection(): HubConnection | null {
    return this.connection;
  }
}

export const voipHubService = new VoipHubService();
