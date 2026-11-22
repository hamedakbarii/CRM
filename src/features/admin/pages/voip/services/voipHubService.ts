// src/features/admin/pages/voip/services/voipHubService.ts
import {
  HubConnection,
  HubConnectionBuilder,
  LogLevel,
} from "@microsoft/signalr";

const BASE_URL = import.meta.env.VITE_REACT_APP_BASE_URL;

class VoipHubService {
  private connection: HubConnection | null = null;
  private isStarting: boolean = false; // 👈 محافظ برای جلوگیری از شروع همزمان

  public async startConnection(): Promise<HubConnection | null> {
    // اگر از قبل متصل است، همان را برگردان
    if (this.connection && this.connection.state === "Connected") {
      console.log("ℹ️ اتصال از قبل برقرار است.");
      return this.connection;
    }

    // اگر در حال شروع است، منتظر بمان تا تمام شود
    if (this.isStarting) {
      console.log("⏳ در حال برقراری اتصال، لطفاً صبر کنید...");
      // یک حلقه ساده برای انتظار
      while (this.isStarting) {
        await new Promise((resolve) => setTimeout(resolve, 100));
      }
      return this.connection;
    }

    this.isStarting = true;

    try {
      const newConnection = new HubConnectionBuilder()
        .withUrl(`${BASE_URL}callhub`, {
          withCredentials: false,
        })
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
    } finally {
      this.isStarting = false;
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

  public async stopConnection(): Promise<void> {
    if (this.connection) {
      await this.connection.stop();
      this.connection = null;
      console.log("🛑 اتصال به Call Hub قطع شد.");
    }
  }

  public getConnection(): HubConnection | null {
    return this.connection;
  }
}

export const voipHubService = new VoipHubService();
