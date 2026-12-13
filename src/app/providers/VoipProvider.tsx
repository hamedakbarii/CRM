"use client";

import { createContext, useCallback, useEffect, useRef, useState } from "react";
import { Avatar } from "@mui/material";
import type { HubConnection } from "@microsoft/signalr";

import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import { voipHubService } from "@/features/admin/pages/voip/services/voipHubService";
import { getTenant } from "@/features/admin/pages/voip/services";
import { localStoragesName } from "@/shared/constants/enums";
import localStorageUtils from "@/shared/lib/utils/localStorage";
import { toPersianDigits } from "@/shared/lib/helper/dateTimeHelper";
// import { ICONS } from "@/shared/constants/icons";

// ۱. تعریف نوع داده‌ها
type CallType = "IncomingCall" | "OutgoingCall";

/**
 * ساختار رویداد تماس که از هاب دریافت می‌شود:
 * {
 *   callerNumber: "118" | "+989377550980",
 *   destinationExtension: "909377550980" | "118",
 *   timestamp: "2026-12-07T08:32:13.909402Z",
 *   callerName: "118",
 *   callType: "IncomingCall" | "OutgoingCall"
 * }
 */
type VoipCall = {
  callType: CallType;
  callerNumber: string;
  destinationExtension: string;
  callerName?: string;
  timestamp?: string;
  /** سرور فعلاً این فیلد را نمی‌فرستد؛ برای سازگاری نگه داشته شده است */
  callId?: string;
};

type VoipContextType = {
  activeCall: VoipCall | null;
  isConnected: boolean;
  answerCall: () => void;
  hangupCall: () => void;
  clearActiveCall: () => void;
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

/**
 * تشخیص نوع تماس از روی `callType`.
 * اگر رویداد از نام خروجی‌دار آمده باشد، مقدار پیش‌فرض همان خواهد بود.
 */
const normalizeCallType = (data: any, fallback?: CallType): CallType => {
  const raw =
    toText(
      pick(
        data,
        "callType",
        "CallType",
        "type",
        "Type",
        "direction",
        "Direction",
      ),
    )?.toLowerCase() ?? "";

  if (raw.includes("out")) return "OutgoingCall";
  if (raw.includes("in")) return "IncomingCall";

  return fallback ?? "IncomingCall";
};

/** یکسان‌سازی DTO تماس برای هر دو حالت camelCase و PascalCase */
const normalizeCall = (data: any, fallbackType?: CallType): VoipCall => {
  // اگر سرور DTO را داخل یک فیلد (مثل callInfo) بفرستد، همان باز می‌شود
  const payload = data?.callInfo ?? data?.CallInfo ?? data;

  const callerNumber =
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
    ) ?? "ناشناس";

  const destinationExtension =
    toText(
      pick(
        payload,
        "destinationExtension",
        "DestinationExtension",
        "calleeNumber",
        "CalleeNumber",
        "destination",
        "Destination",
        "to",
        "To",
      ),
    ) ?? "";

  const callerName = toText(
    pick(payload, "callerName", "CallerName", "callerIdName", "CallerIdName"),
  );

  const timestamp = toText(
    pick(payload, "timestamp", "Timestamp", "createDate", "CreateDate"),
  );

  const callId = toText(
    pick(payload, "callId", "CallId", "callID", "CallID", "id", "Id"),
  );

  return {
    callType: normalizeCallType(payload, fallbackType),
    callerNumber,
    destinationExtension,
    ...(callerName ? { callerName } : {}),
    ...(timestamp ? { timestamp } : {}),
    ...(callId ? { callId } : {}),
  };
};

/**
 * شناسه‌ای که برای «پاسخ» یا «قطع تماس» به هاب ارسال می‌شود.
 * رویدادهای فعلی سرور `callId` ندارند؛ بنابراین:
 * - تماس ورودی: شماره تماس‌گیرنده
 * - تماس خروجی: شماره مقصد
 */
const resolveCallIdentifier = (call: VoipCall): string =>
  call.callId?.trim() ||
  (call.callType === "OutgoingCall"
    ? call.destinationExtension
    : call.callerNumber);

/** نمایش ساعت تماس به‌صورت فارسی (timestamp سرور UTC است) */
const formatCallTime = (timestamp?: string): string => {
  if (!timestamp) return "";
  // مرورگرها بیش از ۳ رقم اعشار را در ثانیه قبول نمی‌کنند
  const normalized = timestamp.replace(/(\.\d{3})\d+/, "$1");
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return "";

  return toPersianDigits(
    date.toLocaleTimeString("fa-IR", {
      hour: "2-digit",
      minute: "2-digit",
    }),
  );
};

const AVATAR_BASE_URL =
  import.meta.env.VITE_REACT_APP_API_BASE_URL?.replace(/\/api\/?$/, "") ?? "";

const VoipContext = createContext<VoipContextType | undefined>(undefined);

// ۲. ساخت Provider
function VoipProvider({ children }: { children: React.ReactNode }) {
  const [activeCall, setActiveCall] = useState<VoipCall | null>(null);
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

    const onCall = (data: any, fallbackType?: CallType) => {
      console.log("📥 [VoipProvider] رویداد تماس دریافت شد:", data);

      if (!data || typeof data !== "object") {
        console.warn(
          "⚠️ [VoipProvider] محتوای رویداد تماس قابل استفاده نیست:",
          data,
        );
      }

      const normalized = normalizeCall(data ?? {}, fallbackType);

      console.log("📞 [VoipProvider] تماس نرمال‌شده:", normalized);

      if (!normalized.callId) {
        console.warn(
          "⚠️ [VoipProvider] شناسه تماس (callId) در پیام نیست؛ از شماره به‌عنوان شناسه استفاده می‌شود.",
        );
      }

      setActiveCall(normalized);

      // پخش صدای زنگ فقط برای تماس ورودی
      if (normalized.callType === "IncomingCall") {
        const audio = new Audio("/sounds/ringtone.mp3");
        audio.play().catch(() => {
          /* فایل زنگ موجود نیست؛ نادیده گرفته می‌شود */
        });
      }
    };

    const onCallEnded = (data: any) => {
      console.log("📴 [VoipProvider] تماس پایان یافت:", data);

      // رویداد CallEnded هم می‌تواند شماره یا شناسه داشته باشد
      const endedIdentifier =
        toText(
          pick(data, "callId", "CallId", "callID", "CallID", "id", "Id"),
        ) ||
        toText(
          pick(
            data,
            "callerNumber",
            "CallerNumber",
            "destinationExtension",
            "DestinationExtension",
          ),
        ) ||
        "";

      setActiveCall((previous) => {
        if (!previous) return previous;
        // اگر شناسه‌ای در پیام نبود، همه تماس‌ها بسته می‌شوند
        if (!endedIdentifier) return null;

        const currentIdentifier = resolveCallIdentifier(previous);

        return currentIdentifier && currentIdentifier === endedIdentifier
          ? null
          : previous;
      });
    };

    // رویدادهای تماس: خروجی ممکن است با نام دیگری ارسال شود؛ همه پوشش داده می‌شوند.
    const callEvents: { name: string; fallbackType?: CallType }[] = [
      { name: "ReceiveIncomingCall" },
      { name: "ReceiveOutgoingCall", fallbackType: "OutgoingCall" },
      { name: "OutgoingCall", fallbackType: "OutgoingCall" },
    ];

    const callHandlers = callEvents.map(({ name, fallbackType }) => ({
      name,
      handler: (data: any) => onCall(data, fallbackType),
    }));

    const init = async () => {
      console.log("🚀 [VoipProvider] شروع فرآیند اتصال به Call Hub...");

      // ۱. دریافت tenant جاری و کلید مخفی آن
      let tenantSecretKey = envTenantSecretKey;
      try {
        const tenant = await getTenant(currentTenantId, { silent: true });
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
      callHandlers.forEach(({ name, handler }) => connection.on(name, handler));
      connection.on("CallEnded", onCallEnded);
      console.log(
        "👂 [VoipProvider] شنونده‌های هاب ثبت شدند:",
        [...callEvents.map((event) => event.name), "CallEnded"].join("، "),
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
        callHandlers.forEach(({ name, handler }) =>
          connection.off(name, handler),
        );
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
  const answerCall = useCallback(() => {
    if (!activeCall) return;

    const identifier = resolveCallIdentifier(activeCall);

    if (!identifier || identifier === "ناشناس") {
      console.warn(
        "⚠️ [VoipProvider] شناسه‌ای برای پاسخ به تماس موجود نیست؛ بنر بسته می‌شود.",
      );
      setActiveCall(null);
      return;
    }

    console.log("📞 [VoipProvider] پاسخ به تماس:", identifier);

    connectionRef.current?.invoke("AnswerCall", identifier).catch((error) => {
      console.error("❌ [VoipProvider] خطا در پاسخ به تماس:", error);
    });

    setActiveCall(null);
  }, [activeCall]);

  const hangupCall = useCallback(() => {
    if (!activeCall) return;

    const identifier = resolveCallIdentifier(activeCall);

    if (identifier && identifier !== "ناشناس") {
      console.log("📴 [VoipProvider] قطع تماس:", identifier);

      connectionRef.current?.invoke("HangupCall", identifier).catch((error) => {
        console.error("❌ [VoipProvider] خطا در قطع تماس:", error);
      });
    } else {
      console.warn(
        "⚠️ [VoipProvider] شناسه‌ای برای قطع تماس موجود نیست؛ فقط بنر بسته می‌شود.",
      );
    }

    setActiveCall(null);
  }, [activeCall]);

  return (
    <VoipContext.Provider
      value={{
        activeCall,
        isConnected,
        answerCall,
        hangupCall,
        clearActiveCall: () => setActiveCall(null),
      }}
    >
      {children}

      {activeCall && (
        <CallBanner
          call={activeCall}
          employeeName={userInfo?.name}
          employeePicture={userInfo?.picture}
          onAnswer={answerCall}
          onHangup={hangupCall}
        />
      )}
    </VoipContext.Provider>
  );
}

function CallBanner({
  call,
  employeeName,
  employeePicture,
  // onAnswer,
  // onHangup,
}: {
  call: VoipCall;
  employeeName?: string;
  employeePicture?: string;
  onAnswer: () => void;
  onHangup: () => void;
}) {
  const isOutgoing = call.callType === "OutgoingCall";
  const callTime = formatCallTime(call.timestamp);

  // در تماس ورودی، شماره‌ی بیرونی همان callerNumber است و داخلیِ مقصد destinationExtension.
  // در تماس خروجی برعکس: مقصد همان destinationExtension است و داخلیِ ما callerNumber.
  const contactNumber = isOutgoing
    ? call.destinationExtension
    : call.callerNumber;
  const contactLabel = isOutgoing ? "شماره مقصد" : "شماره تماس‌گیرنده";

  const extension = isOutgoing ? call.callerNumber : call.destinationExtension;
  const extensionLabel = isOutgoing ? "داخلی شما" : "داخلی مقصد";

  // در تماس خروجی، callerName همان داخلی خودمان است و اطلاعاتی به مقصد اضافه نمی‌کند
  const contactName =
    !isOutgoing && call.callerName && call.callerName !== contactNumber
      ? call.callerName
      : undefined;

  return (
    <div
      dir="rtl"
      className="fixed bottom-6 left-6 z-[99999] w-96 max-w-[calc(100vw-3rem)] rounded-2xl border border-gray-200 bg-white shadow-2xl overflow-hidden animate-[fadeIn_.2s_ease-out]"
    >
      <div
        className={`px-4 py-2 text-sm font-bold text-white flex items-center gap-2 ${
          isOutgoing ? "bg-sky-600" : "bg-emerald-500"
        }`}
      >
        <span className="relative flex size-2">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-white opacity-75" />
          <span className="relative inline-flex size-2 rounded-full bg-white" />
        </span>

        {isOutgoing ? "تماس خروجی" : "تماس ورودی"}

        {callTime && (
          <span className="ms-auto text-[11px] font-normal opacity-90">
            {callTime}
          </span>
        )}
      </div>

      <div className="p-4 space-y-3">
        <div className="flex items-center gap-3">
          <Avatar
            src={
              employeePicture ? AVATAR_BASE_URL + employeePicture : undefined
            }
            className={`!w-11 !h-11 font-bold ${
              isOutgoing
                ? "bg-sky-100 !text-sky-700"
                : "bg-emerald-100 !text-emerald-700"
            }`}
          >
            {employeeName?.trim().charAt(0) || "؟"}
          </Avatar>

          <div className="min-w-0">
            <p className="text-sm font-bold text-gray-800 truncate">
              {employeeName?.trim() || "کارمند"}
            </p>
            <p className="text-xs text-gray-400">
              {isOutgoing ? "تماس‌گیرنده" : "کارمند پاسخ‌گو"}
            </p>
          </div>

          <div className="ms-auto text-left shrink-0">
            <p className="text-[11px] text-gray-400">{contactLabel}</p>
            <p className="text-lg font-bold text-gray-800" dir="ltr">
              {contactNumber || "—"}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 text-xs text-gray-500">
          <span className="truncate">{contactName}</span>

          {extension && (
            <span className="text-gray-400 shrink-0" dir="rtl">
              {extensionLabel}:{" "}
              <span dir="ltr">{toPersianDigits(extension)}</span>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export { VoipProvider, VoipContext };
