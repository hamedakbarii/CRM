import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import toast from "react-hot-toast";

import {
  getAllTenant,
  getTenant,
  setTenantSetting,
} from "@/features/admin/pages/voip/services";
import {
  resolveHubUrl,
  saveHubUrlOverride,
  clearHubUrlOverride,
} from "@/features/admin/pages/voip/services/voipHubService";
import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import localStorageUtils from "@/shared/lib/utils/localStorage";
import { localStoragesName } from "@/shared/constants/enums";
import { ButtonUI } from "@/shared/ui/buttonUI";

type TenantOption = {
  id: number;
  name: string;
};

type TenantInfo = {
  id?: number;
  name?: string;
  tenantSecretKey?: string;
  host?: string;
  port?: number;
  username?: string;
  [key: string]: unknown;
};

type SipSettingData = {
  host: string;
  port: number;
  username: string;
  password: string;
};

const normalizeTenantList = (res: any): TenantOption[] => {
  const raw = res?.value ?? res?.data ?? res;
  const list = Array.isArray(raw)
    ? raw
    : Array.isArray(raw?.list)
      ? raw.list
      : Array.isArray(raw?.items)
        ? raw.items
        : [];

  return list
    .filter((item: any) => item && typeof item.id === "number")
    .map((item: any) => ({ id: item.id, name: item.name ?? `مرکز ${item.id}` }));
};

const normalizeTenantInfo = (res: any): TenantInfo | null => {
  const raw = res?.value ?? res?.data ?? res;
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  return raw as TenantInfo;
};

const getSelectedTenantIdFromPrefs = (): number | null => {
  const prefs = localStorageUtils.getItem(
    localStoragesName.workPlacePreferencesKey,
  ) as { tenantId?: number } | null;

  return prefs?.tenantId ?? null;
};

export default function VoipSettingsPage() {
  const storeTenants = useAppSelector((s) => s.user.tenants);

  const [tenants, setTenants] = useState<TenantOption[]>([]);
  const [selectedTenantId, setSelectedTenantId] = useState<number | null>(null);
  const [tenantInfo, setTenantInfo] = useState<TenantInfo | null>(null);

  const [loadingTenants, setLoadingTenants] = useState(false);
  const [loadingTenant, setLoadingTenant] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);

  const [settingData, setSettingData] = useState<SipSettingData>({
    host: "",
    port: 5060,
    username: "",
    password: "",
  });

  const [hubUrl, setHubUrl] = useState<string>(() => resolveHubUrl());

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    setSettingData((prev) => ({
      ...prev,
      [name]: name === "port" ? Number(value) : value,
    }));
  };

  useEffect(() => {
    let cancelled = false;

    const loadTenants = async () => {
      setLoadingTenants(true);
      try {
        const res = await getAllTenant();
        let list = normalizeTenantList(res);

        if (!list.length && storeTenants?.length) {
          list = storeTenants.map((t) => ({ id: t.id, name: t.name }));
        }

        if (cancelled) return;
        setTenants(list);

        if (list.length) {
          const preferred = getSelectedTenantIdFromPrefs();
          const exists = list.some((t) => t.id === preferred);

          setSelectedTenantId(exists ? preferred! : list[0].id);
        }
      } catch (error) {
        console.error("خطا در دریافت لیست مراکز VoIP:", error);
        if (!cancelled) toast.error("دریافت لیست مراکز انجام نشد.");
      } finally {
        if (!cancelled) setLoadingTenants(false);
      }
    };

    void loadTenants();

    return () => {
      cancelled = true;
    };
  }, [storeTenants]);

  useEffect(() => {
    if (selectedTenantId === null) return;

    let cancelled = false;

    const loadTenantInfo = async () => {
      setLoadingTenant(true);
      setTenantInfo(null);
      try {
        const res = await getTenant(selectedTenantId);
        console.log("🏢 [VoipSettings] پاسخ get-tenant:", res);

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
        if (!cancelled) setLoadingTenant(false);
      }
    };

    void loadTenantInfo();

    return () => {
      cancelled = true;
    };
  }, [selectedTenantId]);

  const handleSaveSettings = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (selectedTenantId === null) {
      toast.error("ابتدا مرکز را انتخاب کنید.");
      return;
    }

    setSavingSettings(true);
    try {
      const res = await setTenantSetting({
        tenantId: selectedTenantId,
        ...settingData,
      });

      if (res?.isSuccess === false) {
        toast.error(res?.message || "ذخیره تنظیمات انجام نشد.");
        return;
      }

      toast.success("تنظیمات VoIP با موفقیت ذخیره شد.");
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message || "خطا در ذخیره تنظیمات VoIP.",
      );
    } finally {
      setSavingSettings(false);
    }
  };

  const handleCopySecret = async () => {
    if (!tenantInfo?.tenantSecretKey) return;

    try {
      await navigator.clipboard.writeText(tenantInfo.tenantSecretKey);
      toast.success("کلید مخفی مرکز کپی شد.");
    } catch {
      toast.error("کپی کلید مخفی انجام نشد.");
    }
  };

  const handleSaveHubUrl = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const value = hubUrl.trim();

    if (value && !/^https?:\/\//i.test(value)) {
      toast.error("آدرس هاب باید با http:// یا https:// شروع شود.");
      return;
    }

    if (value) {
      saveHubUrlOverride(value);
    } else {
      clearHubUrlOverride();
    }

    toast.success("آدرس هاب ذخیره شد. برای اعمال، صفحه را دوباره بارگذاری کنید.");
  };

  const selectedTenant = tenants.find((t) => t.id === selectedTenantId);

  return (
    <div
      className="p-4 md:p-6 w-full mx-auto relative bg-gray-50/50 h-full overflow-y-auto"
      dir="rtl"
    >
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">تنظیمات VoIP</h1>
        <p className="text-gray-500 text-sm mt-1">
          پیکربندی مرکز، کلید اتصال و سرور تلفن برای سیستم VoIP Gateway
        </p>
      </div>

      <div className="flex flex-col gap-5">
        {/* اطلاعات مرکز */}
        <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-bold text-gray-800 mb-4">
            اطلاعات مرکز
          </h2>

          <div className="grid md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                مرکز (Tenant)
              </label>
              <select
                value={selectedTenantId ?? ""}
                onChange={(e) => setSelectedTenantId(Number(e.target.value))}
                disabled={loadingTenants || !tenants.length}
                className="w-full border border-gray-300 rounded-lg shadow-sm p-2.5 bg-white focus:ring-2 focus:ring-blue-100 focus:border-blue-500 transition-colors disabled:bg-gray-100"
              >
                {!tenants.length && <option value="">مرکزی یافت نشد</option>}
                {tenants.map((tenant) => (
                  <option key={tenant.id} value={tenant.id}>
                    {tenant.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                شناسه مرکز (Tenant ID)
              </label>
              <input
                type="text"
                value={selectedTenantId ?? ""}
                readOnly
                dir="ltr"
                className="w-full border border-gray-300 rounded-lg shadow-sm p-2.5 bg-gray-50 text-left"
              />
            </div>
          </div>

          <div className="mt-5 grid md:grid-cols-[1fr_auto] gap-3 items-end">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                کلید مخفی مرکز (Tenant Secret Key)
              </label>
              <input
                type="text"
                value={
                  loadingTenant
                    ? "در حال دریافت..."
                    : (tenantInfo?.tenantSecretKey ?? "")
                }
                readOnly
                dir="ltr"
                placeholder="—"
                className="w-full border border-gray-300 rounded-lg shadow-sm p-2.5 bg-gray-50 text-left font-mono text-sm"
              />
            </div>

            <ButtonUI
              type="button"
              onClick={handleCopySecret}
              disabled={!tenantInfo?.tenantSecretKey}
              className="bg-gray-700! h-[42px]"
            >
              کپی کلید
            </ButtonUI>
          </div>

          {tenantInfo?.name && (
            <p className="text-xs text-gray-500 mt-3">
              نام مرکز در سامانه VoIP: {tenantInfo.name}
            </p>
          )}
        </section>

        {/* تنظیمات SIP */}
        <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-bold text-gray-800 mb-1">
            تنظیمات اتصال تلفن (SIP)
          </h2>
          <p className="text-xs text-gray-500 mb-5">
            این مقادیر برای{" "}
            {selectedTenant?.name ? `مرکز «${selectedTenant.name}»` : "مرکز انتخابی"}{" "}
            ذخیره می‌شود.
          </p>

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
                  dir="ltr"
                  placeholder="sip.example.com"
                  className="w-full border border-gray-300 rounded-lg shadow-sm p-2.5 text-left focus:ring-2 focus:ring-blue-100 focus:border-blue-500 transition-colors"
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
                  min={1}
                  max={65535}
                  dir="ltr"
                  placeholder="5060"
                  className="w-full border border-gray-300 rounded-lg shadow-sm p-2.5 text-left focus:ring-2 focus:ring-blue-100 focus:border-blue-500 transition-colors"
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
                  dir="ltr"
                  className="w-full border border-gray-300 rounded-lg shadow-sm p-2.5 text-left focus:ring-2 focus:ring-blue-100 focus:border-blue-500 transition-colors"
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
                  dir="ltr"
                  className="w-full border border-gray-300 rounded-lg shadow-sm p-2.5 text-left focus:ring-2 focus:ring-blue-100 focus:border-blue-500 transition-colors"
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <ButtonUI
                type="submit"
                loading={savingSettings}
                disabled={savingSettings || selectedTenantId === null}
                className="bg-gray-700!"
              >
                ذخیره تنظیمات
              </ButtonUI>
            </div>
          </form>
        </section>

        {/* آدرس هاب */}
        <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-bold text-gray-800 mb-1">
            آدرس هاب تماس (Call Hub)
          </h2>
          <p className="text-xs text-gray-500 mb-5">
            آدرس SignalR Hub که برای دریافت تماس‌های ورودی استفاده می‌شود. خالی
            گذاشتن این فیلد یعنی استفاده از مقدار پیش‌فرض برنامه.
          </p>

          <form
            onSubmit={handleSaveHubUrl}
            className="grid md:grid-cols-[1fr_auto] gap-3 items-end"
          >
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                آدرس هاب
              </label>
              <input
                type="url"
                value={hubUrl}
                onChange={(e) => setHubUrl(e.target.value)}
                dir="ltr"
                placeholder="https://example.com/callhub"
                className="w-full border border-gray-300 rounded-lg shadow-sm p-2.5 text-left focus:ring-2 focus:ring-blue-100 focus:border-blue-500 transition-colors"
              />
            </div>

            <ButtonUI type="submit" className="bg-gray-700! h-[42px]">
              ذخیره آدرس هاب
            </ButtonUI>
          </form>
        </section>
      </div>
    </div>
  );
}
