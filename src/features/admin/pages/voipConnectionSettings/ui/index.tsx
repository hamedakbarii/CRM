import { useEffect, useMemo, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import toast from "react-hot-toast";

import {
  getTenant,
  setTenantSetting,
} from "@/features/admin/pages/voip/services";
import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import localStorageUtils from "@/shared/lib/utils/localStorage";
import { localStoragesName } from "@/shared/constants/enums";
import { ButtonUI } from "@/shared/ui/buttonUI";

type SipSettingData = {
  host: string;
  port: number;
  username: string;
  password: string;
};

type TenantPrefs = {
  tenantId?: number;
};

type TenantInfo = {
  name?: string;
  host?: string;
  port?: number;
  username?: string;
};

const readWorkPlacePrefs = (): TenantPrefs => {
  const raw = localStorageUtils.getItem(
    localStoragesName.workPlacePreferencesKey,
  );

  if (!raw) return {};

  // مقدار ممکن است یک‌بار یا دو‌بار JSON شده باشد؛ هر دو حالت پوشش داده می‌شود.
  if (typeof raw === "string") {
    try {
      return JSON.parse(raw) as TenantPrefs;
    } catch {
      return {};
    }
  }

  return raw as TenantPrefs;
};

const normalizeTenantInfo = (res: any): TenantInfo | null => {
  const raw = res?.value ?? res?.data ?? res;
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  return raw as TenantInfo;
};

export default function VoipConnectionSettingsPage() {
  const storeTenants = useAppSelector((s) => s.user.tenants);

  const tenantId = useMemo<number | null>(() => {
    const prefs = readWorkPlacePrefs();
    return prefs.tenantId ?? storeTenants?.[0]?.id ?? null;
  }, [storeTenants]);

  const [tenantInfo, setTenantInfo] = useState<TenantInfo | null>(null);
  const [settingData, setSettingData] = useState<SipSettingData>({
    host: "",
    port: 5060,
    username: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (tenantId === null) return;

    let cancelled = false;

    const loadTenantInfo = async () => {
      setLoading(true);
      try {
        const res = await getTenant(tenantId);
        if (cancelled) return;

        const info = normalizeTenantInfo(res);
        setTenantInfo(info);

        if (info) {
          setSettingData((prev) => ({
            ...prev,
            host: String(info.host ?? ""),
            port: Number(info.port ?? prev.port ?? 5060),
            username: String(info.username ?? ""),
          }));
        }
      } catch (error) {
        console.error("خطا در دریافت اطلاعات مرکز VoIP:", error);
        if (!cancelled) toast.error("دریافت اطلاعات مرکز انجام نشد.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void loadTenantInfo();

    return () => {
      cancelled = true;
    };
  }, [tenantId]);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    setSettingData((prev) => ({
      ...prev,
      [name]: name === "port" ? Number(value) : value,
    }));
  };

  const handleSaveSettings = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setSaving(true);
    try {
      const res = await setTenantSetting({
        tenantId: tenantId ?? undefined,
        ...settingData,
      });

      if (res?.isSuccess === false) {
        toast.error(res?.message || "ذخیره تنظیمات انجام نشد.");
        return;
      }

      toast.success("تنظیمات اتصال تلفن با موفقیت ذخیره شد.");
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message || "خطا در ذخیره تنظیمات اتصال تلفن.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="p-4 md:p-6 w-full mx-auto relative bg-gray-50/50 h-full overflow-y-auto"
      dir="rtl"
    >
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">
          تنظیمات اتصال تلفن (SIP)
        </h1>
        <p className="text-gray-500 text-sm mt-1">
          پیکربندی سرور، پورت و اطلاعات ورود تلفن برای سیستم VoIP Gateway
        </p>
      </div>

      <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-bold text-gray-800 mb-1">
          پیکربندی اتصال SIP
        </h2>
        <p className="text-xs text-gray-500 mb-5">
          این مقادیر برای{" "}
          {tenantInfo?.name ?? "مرکز فعلی شما"} ذخیره می‌شود.
        </p>

        {tenantId === null && (
          <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
            مرکز (Tenant) مشخص نشده است. لطفاً ابتدا از مدال انتخاب مرکز، مرکز
            خود را انتخاب کنید.
          </div>
        )}

        <form onSubmit={handleSaveSettings} className="flex flex-col">
          <div className="grid md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                آدرس سرور (Host)
              </label>
              <input
                type="text"
                name="host"
                value={settingData.host}
                onChange={handleChange}
                required
                disabled={loading}
                dir="ltr"
                placeholder="sip.example.com"
                className="w-full border border-gray-300 rounded-lg shadow-sm p-2.5 text-left focus:ring-2 focus:ring-blue-100 focus:border-blue-500 transition-colors disabled:bg-gray-100"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                پورت (Port)
              </label>
              <input
                type="number"
                name="port"
                value={settingData.port}
                onChange={handleChange}
                required
                disabled={loading}
                min={1}
                max={65535}
                dir="ltr"
                placeholder="5060"
                className="w-full border border-gray-300 rounded-lg shadow-sm p-2.5 text-left focus:ring-2 focus:ring-blue-100 focus:border-blue-500 transition-colors disabled:bg-gray-100"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                نام کاربری (Username)
              </label>
              <input
                type="text"
                name="username"
                value={settingData.username}
                onChange={handleChange}
                required
                disabled={loading}
                dir="ltr"
                className="w-full border border-gray-300 rounded-lg shadow-sm p-2.5 text-left focus:ring-2 focus:ring-blue-100 focus:border-blue-500 transition-colors disabled:bg-gray-100"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                رمز عبور (Password)
              </label>
              <input
                type="password"
                name="password"
                value={settingData.password}
                onChange={handleChange}
                required
                disabled={loading}
                dir="ltr"
                className="w-full border border-gray-300 rounded-lg shadow-sm p-2.5 text-left focus:ring-2 focus:ring-blue-100 focus:border-blue-500 transition-colors disabled:bg-gray-100"
              />
            </div>
          </div>

          <div className="mt-6 flex justify-end">
            <ButtonUI
              type="submit"
              loading={saving}
              disabled={saving || loading || tenantId === null}
              className="bg-gray-700!"
            >
              ذخیره تنظیمات
            </ButtonUI>
          </div>
        </form>
      </section>
    </div>
  );
}
