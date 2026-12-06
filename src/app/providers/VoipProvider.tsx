"use client";

import { createContext, useCallback, useEffect, useRef, useState } from "react";
import type { HubConnection } from "@microsoft/signalr";

import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import { voipHubService } from "@/features/admin/pages/voip/services/voipHubService";
import { getTenant } from "@/features/admin/pages/voip/services";
import { localStoragesName } from "@/shared/constants/enums";
import localStorageUtils from "@/shared/lib/utils/localStorage";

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

/** اولین فیلد موجود را برمی‌گرداند (پاسخ هاب می‌تواند camelCase یا PascalCase باشد) */
const pick = (data: any, ...keys: string[]): any => {
  for (const key of keys) {
    if (data && data[key] !== undefined && data[key] !== null) return data[key];
  }
  return undefined;
};

const toText = (value: any): string | undefined => {
  if (value === undefined || value === null) return undefined;
  const text = String(value).trim();
  return text ? text : undefined;
};

/** یکسان‌سازی DTO تماس ورودی برای هر دو حالت camelCase و PascalCase */
const normalizeIncomingCall = (data: any): IncomingCall => {
  // اگر سرور DTO را داخل یک فیلد (مثل callInfo) بفرستد، همان باز می‌شود
  const payload = data?.callInfo ?? data?.CallInfo ?? data;
  const calleeNumber = toText(
    pick(
      payload,
      "calleeNumber",
      "CalleeNumber",
      "destination",
      "Destination",
      "to",
      "To",
    ),
  );
  const callerName = toText(
    pick(payload, "callerName", "CallerName", "callerIdName", "CallerIdName"),
  );

  return {
    ...payload,
    callId:
      toText(
        pick(payload, "callId", "CallId", "callID", "CallID", "id", "Id"),
      ) ?? "",
    callerNumber:
      toText(
        pick(
          payload,
          "callerNumber",
          "CallerNumber",
          "originCaller",
          "OriginCaller",
          "from",
          "From",
        ),
      ) ?? "ناشناس",
    ...(calleeNumber ? { calleeNumber } : {}),
    ...(callerName ? { callerName } : {}),
  };
};

/** شناسه تماس پایان‌یافته */
const extractCallId = (data: any): string =>
  toText(pick(data, "callId", "CallId", "callID", "CallID", "id", "Id")) ?? "";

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
  const token = useAppSelector((s) => s.user.token);
  const tenants = useAppSelector((s) => s.user.tenants);

  useEffect(() => {
    if (!employeeId || !token) {
      return;
    }

    // جلوگیری از اجرای توقف زمان‌بندی‌شده ریمونت قبلی (StrictMode / تغییر وابستگی‌ها)
    voipHubService.cancelScheduledStop();

    // مرکز (tenant) فعلی: ابتدا انتخاب کاربر، سپس تنها مرکز موجود
    const prefs = localStorageUtils.getItem(
      localStoragesName.workPlacePreferencesKey,
    ) as { tenantId?: number } | null;

    const savedTenantId = prefs?.tenantId;
    const tenantList = tenants ?? [];

    const currentTenantId =
      savedTenantId &&
      (!tenantList.length || tenantList.some((t) => t.id === savedTenantId))
        ? savedTenantId
        : (tenantList[0]?.id ?? null);

    if (!currentTenantId) {
      console.log(
        "⏳ [VoipProvider] tenantId مشخص نیست، دریافت کلید و اتصال انجام نمی‌شود.",
      );
      return;
    }

    let disposed = false;

    const onIncomingCall = (data: any) => {
      console.log("📥 [VoipProvider] تماس ورودی دریافت شد:", data);

      if (!data || typeof data !== "object") {
        console.warn(
          "⚠️ [VoipProvider] محتوای رویداد ReceiveIncomingCall قابل استفاده نیست:",
          data,
        );
      }

      const normalized = normalizeIncomingCall(data ?? {});

      console.log("📞 [VoipProvider] تماس نرمال‌شده:", normalized);

      if (!normalized.callId) {
        console.warn(
          "⚠️ [VoipProvider] شناسه تماس در پیام پیدا نشد. کلیدهای پیام:",
          Object.keys(data ?? {}),
        );
      }

      setIncomingCall(normalized);

      // پخش صدای زنگ (در صورت وجود فایل)
      const audio = new Audio("/sounds/ringtone.mp3");
      audio.play().catch(() => {
        /* فایل زنگ موجود نیست؛ نادیده گرفته می‌شود */
      });
    };

    const onCallEnded = (data: any) => {
      console.log("📴 [VoipProvider] تماس پایان یافت:", data);

      const endedCallId = extractCallId(data);

      setIncomingCall((previous) => {
        if (!previous) return previous;
        // اگر شناسه‌ای در پیام نبود یا برای همین تماس بود، بنر بسته می‌شود
        if (!endedCallId || !previous.callId) return null;
        return previous.callId === endedCallId ? null : previous;
      });
    };

    const init = async () => {
      console.log("🚀 [VoipProvider] شروع فرآیند اتصال به Call Hub...");

      // ۱. دریافت tenant جاری و کلید مخفی آن
      let tenantSecretKey = envTenantSecretKey;
      try {
        const tenant = await getTenant(currentTenantId);
        console.log("🏢 [VoipProvider] پاسخ get-tenant:", tenant);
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
      voipHubService.cancelScheduledStop();

      const connection = await voipHubService.startConnection();
      if (!connection || disposed) return;

      connectionRef.current = connection;

      connection.onreconnecting(() => {
        console.warn("🔌 [VoipProvider] اتصال هاب قطع شد، در حال تلاش مجدد...");
        setIsConnected(false);
      });
      connection.onreconnected(() => {
        console.log("🔌 [VoipProvider] اتصال هاب دوباره برقرار شد.");
        setIsConnected(true);

        // پس از هر اتصال مجدد، ثبت داخلی باید دوباره به هاب اعلام شود
        void voipHubService
          .registerExtension(tenantSecretKey, employeeId)
          .then((ok) => {
            if (disposed) return;
            setIsConnected(ok);
            console.log(
              ok
                ? `📞 [VoipProvider] ثبت مجدد داخلی ${employeeId} پس از اتصال مجدد انجام شد.`
                : "❌ [VoipProvider] ثبت مجدد داخلی پس از اتصال مجدد ناموفق بود.",
            );
          });
      });
      connection.onclose(() => {
        console.warn("🛑 [VoipProvider] اتصال هاب بسته شد.");
        setIsConnected(false);
      });

      // ۳. ثبت شنونده‌ها قبل از ثبت داخلی
      connection.on("ReceiveIncomingCall", onIncomingCall);
      connection.on("CallEnded", onCallEnded);
      console.log(
        "👂 [VoipProvider] شنونده‌های هاب ثبت شدند: ReceiveIncomingCall، CallEnded",
      );

      // ۴. ثبت داخلی با شناسه کارمند واقعی
      const registered = await voipHubService.registerExtension(
        tenantSecretKey,
        employeeId,
      );

      if (disposed) return;
      setIsConnected(registered);
      console.log(
        registered
          ? `📞 [VoipProvider] داخلی ${employeeId} با موفقیت در هاب ثبت شد.`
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

      voipHubService.scheduleStop();
      connectionRef.current = null;
      tenantSecretKeyRef.current = "";
    };
  }, [employeeId, token, tenants]);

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

      {incomingCall && (
        <IncomingCallBanner
          call={incomingCall}
          onAnswer={() => answerCall(incomingCall.callId)}
          onReject={() => hangupCall(incomingCall.callId)}
        />
      )}
    </VoipContext.Provider>
  );
}

function IncomingCallBanner({
  call,
  // onAnswer,
  // onReject,
}: {
  call: IncomingCall;
  onAnswer: () => void;
  onReject: () => void;
}) {
  return (
    <div
      dir="rtl"
      className="fixed bottom-6 left-6 z-[99999] w-80 rounded-2xl border border-emerald-300 bg-white shadow-2xl overflow-hidden animate-[fadeIn_.2s_ease-out]"
    >
      <div className="bg-emerald-500 text-white px-4 py-2 text-sm font-bold flex items-center gap-2">
        <span className="relative flex size-2">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-white opacity-75" />
          <span className="relative inline-flex size-2 rounded-full bg-white" />
        </span>
        تماس ورودی
      </div>

      <div className="p-4 space-y-1">
        <p className="text-lg font-bold text-gray-800" dir="ltr">
          {call.callerNumber}
        </p>
        {call.callerName && (
          <p className="text-sm text-gray-500">{call.callerName}</p>
        )}
        {call.calleeNumber && (
          <p className="text-xs text-gray-400" dir="ltr">
            → {call.calleeNumber}
          </p>
        )}
      </div>

      {/* <div className="flex gap-2 px-4 pb-4">
        <button
          onClick={onAnswer}
          className="flex-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium py-2 transition-colors"
        >
          پاسخ
        </button>
        <button
          onClick={onReject}
          className="flex-1 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-medium py-2 transition-colors"
        >
          رد تماس
        </button>
      </div> */}
    </div>
  );
}

export { VoipProvider, VoipContext };
