"use client";

import { createContext, useCallback, useEffect, useRef, useState } from "react";
import type { HubConnection } from "@microsoft/signalr";

import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import { voipHubService } from "@/features/admin/pages/voip/services/voipHubService";
import { getTenant } from "@/features/admin/pages/voip/services";

// ۱. تعریف نوع داده‌ها
type IncomingCall = {
  callId: string;
  callerNumber: string;
  calleeNumber?: string;
  callerName?: string;
  [key: string]: any;
};

type VoipContextType = {
  incomingCall: IncomingCall | null;
  isConnected: boolean;
  answerCall: (callId: string) => void;
  hangupCall: (callId: string) => void;
  clearIncomingCall: () => void;
};

// کلید مخفی tenant می‌تواند از محیط هم تأمین شود (در صورتی که API آن را برنگرداند)
const envTenantSecretKey: string =
  import.meta.env.VITE_REACT_APP_VOIP_TENANT_SECRET_KEY ?? "";

/**
 * تلاش برای استخراج tenantSecretKey از پاسخ endpoint مربوط به tenant
 */
const extractTenantSecretKey = (response: any): string | null => {
  const value = response?.value ?? response?.data ?? response;
  return (
    value?.tenantSecretKey ??
    value?.secretKey ??
    value?.secret ??
    response?.tenantSecretKey ??
    response?.secretKey ??
    null
  );
};

const VoipContext = createContext<VoipContextType | undefined>(undefined);

// ۲. ساخت Provider
function VoipProvider({ children }: { children: React.ReactNode }) {
  const [incomingCall, setIncomingCall] = useState<IncomingCall | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const connectionRef = useRef<HubConnection | null>(null);
  const tenantSecretKeyRef = useRef<string>("");

  // دریافت اطلاعات کاربر از استور
  const { userInfo } = useAppSelector((s) => s.user);
  const employeeId = userInfo?.employeeId;

  useEffect(() => {
    if (!employeeId) {
      console.log(
        "⏳ [VoipProvider] employeeId موجود نیست، اتصال برقرار نمیشود.",
      );
      return;
    }

    let disposed = false;

    const onIncomingCall = (data: IncomingCall) => {
      console.log("📥 [VoipProvider] تماس ورودی دریافت شد:", data);
      setIncomingCall(data);

      // پخش صدای زنگ
      const audio = new Audio("/sounds/ringtone.mp3");
      audio.play().catch(() => console.log("🔇 خطا در پخش صدای زنگ"));
    };

    const onCallEnded = () => {
      console.log("📴 [VoipProvider] تماس پایان یافت.");
      setIncomingCall(null);
    };

    const init = async () => {
      console.log("🚀 [VoipProvider] شروع فرآیند اتصال به Call Hub...");

      // ۱. دریافت tenant جاری و کلید مخفی آن
      let tenantSecretKey = envTenantSecretKey;
      try {
        const tenant = await getTenant();
        tenantSecretKey = extractTenantSecretKey(tenant) ?? tenantSecretKey;
      } catch (error) {
        console.error("❌ [VoipProvider] خطا در دریافت اطلاعات tenant:", error);
      }

      if (disposed) return;

      if (!tenantSecretKey) {
        console.error(
          "❌ [VoipProvider] کلید مخفی tenant در دسترس نیست. اتصال به هاب متوقف شد.",
        );
        return;
      }

      tenantSecretKeyRef.current = tenantSecretKey;

      // ۲. برقراری اتصال به هاب
      const connection = await voipHubService.startConnection();
      if (!connection || disposed) return;

      connectionRef.current = connection;

      // ۳. ثبت شنوندهها قبل از ثبت داخلی
      connection.on("ReceiveIncomingCall", onIncomingCall);
      connection.on("CallEnded", onCallEnded);

      // ۴. ثبت داخلی با شناسه کارمند واقعی
      const registered = await voipHubService.registerExtension(
        tenantSecretKey,
        employeeId,
      );

      if (disposed) return;
      setIsConnected(registered);
      console.log(
        registered
          ? "📞 [VoipProvider] داخلی با موفقیت در هاب ثبت شد."
          : "❌ [VoipProvider] ثبت داخلی در هاب ناموفق بود.",
      );
    };

    init();

    // پاکسازی هنگام خروج یا تغییر کاربر
    return () => {
      disposed = true;

      const connection = connectionRef.current;
      if (connection) {
        connection.off("ReceiveIncomingCall", onIncomingCall);
        connection.off("CallEnded", onCallEnded);
      }

      if (tenantSecretKeyRef.current) {
        void voipHubService.unregisterExtension(
          tenantSecretKeyRef.current,
          employeeId,
        );
      }
      void voipHubService.stopConnection();
      connectionRef.current = null;
      tenantSecretKeyRef.current = "";
    };
  }, [employeeId]);

  // توابع کمکی برای کنترل تماس
  const answerCall = useCallback((callId: string) => {
    console.log("📞 [VoipProvider] پاسخ به تماس:", callId);
    connectionRef.current?.invoke("AnswerCall", callId).catch((error) => {
      console.error("❌ [VoipProvider] خطا در پاسخ به تماس:", error);
    });
    setIncomingCall(null);
  }, []);

  const hangupCall = useCallback((callId: string) => {
    console.log("📴 [VoipProvider] قطع تماس:", callId);
    connectionRef.current?.invoke("HangupCall", callId).catch((error) => {
      console.error("❌ [VoipProvider] خطا در قطع تماس:", error);
    });
    setIncomingCall(null);
  }, []);

  return (
    <VoipContext.Provider
      value={{
        incomingCall,
        isConnected,
        answerCall,
        hangupCall,
        clearIncomingCall: () => setIncomingCall(null),
      }}
    >
      {children}
    </VoipContext.Provider>
  );
}

export { VoipProvider, VoipContext };
