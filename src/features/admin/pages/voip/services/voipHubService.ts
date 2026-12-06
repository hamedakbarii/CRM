// src/features/admin/pages/voip/services/voipHubService.ts
import {
  HubConnection,
  HubConnectionBuilder,
  LogLevel,
} from "@microsoft/signalr";

import localStorageUtils from "@/shared/lib/utils/localStorage";

const envHubUrl: string | undefined =
  import.meta.env.VITE_REACT_APP_VOIP_HUB_URL;

/**
 * آدرس پیش‌فرض هاب تماس (VoIP Gateway).
 * آدرس هاب با آدرس سرور CRM یکی نیست و روی پورت جداگانه سرویس VoIP قرار دارد.
 */
export const DEFAULT_VOIP_HUB_URL = "http://192.168.10.16:1015/callhub";

/** کلید ذخیره آدرس هاب در صفحه «تنظیمات VoIP» */
export const VOIP_HUB_URL_KEY = "voipHubUrl";

const readStoredHubUrl = (): string => {
  const stored = localStorageUtils.getItem(VOIP_HUB_URL_KEY);
  return typeof stored === "string" ? stored.trim() : "";
};

/**
 * آدرس ورودی کاربر را به آدرس پایه هاب تبدیل می‌کند:
 * - حذف `/negotiate?negotiateVersion=1` و پارامترهای کوئری
 * - حذف اسلش انتهایی
 * - افزودن `http://` در صورت نبودن پروتکل
 * مثال: `http://192.168.10.16:1015/callhub/negotiate?negotiateVersion=1` ← `http://192.168.10.16:1015/callhub`
 */
export const normalizeHubUrl = (url: string): string => {
  let value = (url ?? "").trim().replace(/^["']+|["']+$/g, "");
  if (!value) return "";

  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(value)) {
    value = `http://${value}`;
  }

  return value
    .replace(/\/negotiate\/?(\?.*)?$/i, "")
    .replace(/[?#].*$/, "")
    .replace(/\/+$/, "");
};

export const saveHubUrlOverride = (url: string): void => {
  const normalized = normalizeHubUrl(url);
  if (!normalized) return;
  localStorageUtils.setItem(VOIP_HUB_URL_KEY, normalized);
};

export const clearHubUrlOverride = (): void => {
  localStorageUtils.removeItem(VOIP_HUB_URL_KEY);
};

/** آدرسی که نسخه قدیمی به‌صورت خودکار از آدرس سرور CRM می‌ساخت */
const legacyDerivedHubUrl = (): string => {
  const baseUrl: string =
    import.meta.env.VITE_REACT_APP_BASE_URL ||
    import.meta.env.VITE_REACT_APP_API_BASE_URL ||
    "";
  if (!baseUrl) return "";
  return normalizeHubUrl(`${baseUrl.replace(/\/+$/, "")}/callhub`);
};

/**
 * آدرس هاب تماس.
 * اولویت: تنظیم ذخیره‌شده در پنل، سپس متغیر محیطی و در نهایت آدرس پیش‌فرض درگاه VoIP.
 * (آدرس سرور CRM پایه هاب نیست، چون هاب روی پورت 1015 سرویس VoIP است.)
 */
export const resolveHubUrl = (): string => {
  const storedHubUrl = normalizeHubUrl(readStoredHubUrl());
  const legacyHubUrl = legacyDerivedHubUrl();

  // اگر مقدار ذخیره‌شده همان آدرس قدیمی و اشتباه سرور CRM باشد، پاک و نادیده گرفته می‌شود
  if (storedHubUrl && storedHubUrl === legacyHubUrl) {
    console.warn(
      "⚠️ [CallHub] آدرس ذخیره‌شده در مرورگر همان آدرس قدیمی سرور CRM است و نادیده گرفته شد:",
      storedHubUrl,
    );
    clearHubUrlOverride();
  } else if (storedHubUrl) {
    return storedHubUrl;
  }

  const normalizedEnvUrl = normalizeHubUrl(envHubUrl ?? "");
  if (normalizedEnvUrl) return normalizedEnvUrl;

  return normalizeHubUrl(DEFAULT_VOIP_HUB_URL);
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

      const hubUrl = resolveHubUrl();
      console.log(
        "🔗 [CallHub] آدرس هاب:",
        hubUrl,
        "| ذخیره‌شده:",
        readStoredHubUrl() || "—",
        "| env:",
        envHubUrl || "—",
      );

      const newConnection = new HubConnectionBuilder()
        .withUrl(hubUrl, { withCredentials: false })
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
