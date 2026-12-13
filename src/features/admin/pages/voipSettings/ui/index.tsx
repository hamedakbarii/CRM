import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import { getAllTenant, getTenant } from "@/features/admin/pages/voip/services";
import {
  DEFAULT_VOIP_HUB_URL,
  VOIP_HUB_URL_KEY,
  clearHubUrlOverride,
  normalizeHubUrl,
  resolveHubUrl,
  saveHubUrlOverride,
  voipHubService,
} from "@/features/admin/pages/voip/services/voipHubService";

import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import localStorageUtils from "@/shared/lib/utils/localStorage";
import { localStoragesName } from "@/shared/constants/enums";
import { ButtonUI } from "@/shared/ui/buttonUI";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { AutocompleteUI } from "@/shared/ui/autoCompleteUI";

type TenantOption = {
  id: number;
  name: string;
};

type TenantInfo = {
  id?: number;
  name?: string;
  tenantSecretKey?: string;
  [key: string]: unknown;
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
    .map((item: any) => ({
      id: item.id,
      name: item.name ?? `مرکز ${item.id}`,
    }));
};

const normalizeTenantInfo = (res: any): TenantInfo | null => {
  const raw = res?.value ?? res?.data ?? res;
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  return raw as TenantInfo;
};

const readStoredHubUrl = (): string => {
  const stored = localStorageUtils.getItem(VOIP_HUB_URL_KEY);
  return typeof stored === "string" ? stored : "";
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

  const [hubUrlInput, setHubUrlInput] = useState<string>(readStoredHubUrl);
  const [hubUrlOverride, setHubUrlOverride] = useState<string>(readStoredHubUrl);
  const [testingHub, setTestingHub] = useState(false);

  const effectiveHubUrl = resolveHubUrl();

  useEffect(() => {
    let cancelled = false;

    const loadTenants = async () => {
      setLoadingTenants(true);
      try {
        const res = await getAllTenant({ silent: true });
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
        const res = await getTenant(selectedTenantId, { silent: true });
        console.log("🏢 [VoipSettings] پاسخ get-tenant:", res);

        if (cancelled) return;

        const info = normalizeTenantInfo(res);
        setTenantInfo(info);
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

  const handleCopySecret = async () => {
    if (!tenantInfo?.tenantSecretKey) return;

    try {
      await navigator.clipboard.writeText(tenantInfo.tenantSecretKey);
      toast.success("کلید مخفی مرکز کپی شد.");
    } catch {
      toast.error("کپی کلید مخفی انجام نشد.");
    }
  };

  const handleSaveHubUrl = () => {
    const normalized = normalizeHubUrl(hubUrlInput);
    if (!normalized) {
      toast.error("آدرس هاب تماس را وارد کنید.");
      return;
    }

    saveHubUrlOverride(normalized);
    setHubUrlInput(normalized);
    setHubUrlOverride(normalized);
    toast.success("آدرس هاب ذخیره شد. برای اتصال مجدد صفحه را تازه کنید.");
  };

  const handleResetHubUrl = () => {
    clearHubUrlOverride();
    setHubUrlInput("");
    setHubUrlOverride("");
    toast.success("آدرس هاب به مقدار پیش‌فرض بازگشت.");
  };

  const handleTestHub = async () => {
    setTestingHub(true);
    try {
      const connection = await voipHubService.startConnection();
      if (connection) {
        toast.success("اتصال به هاب تماس برقرار شد.");
      } else {
        toast.error("اتصال به هاب تماس برقرار نشد. کنسول مرورگر را بررسی کنید.");
      }
    } finally {
      setTestingHub(false);
    }
  };

  const tenantOptions = tenants.map((tenant) => ({
    label: tenant.name,
    value: tenant.id,
  }));

  const selectedTenantOption =
    tenantOptions.find((option) => option.value === selectedTenantId) ?? null;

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
          <h2 className="text-lg font-bold text-gray-800 mb-4">اطلاعات مرکز</h2>

          <div className="grid md:grid-cols-2 gap-5">
            <AutocompleteUI
              label="مرکز (Tenant)"
              required
              disabled={loadingTenants || !tenants.length}
              selectOption={tenantOptions}
              value={selectedTenantOption}
              onChange={(option) => setSelectedTenantId(option?.value ?? null)}
              noOptionsText="مرکزی یافت نشد"
            />

            {/* 
            <TextFieldUI
              label="شناسه مرکز (Tenant ID)"
              value={selectedTenantId ?? ""}
              placeholder="—"
              slotProps={{ input: { readOnly: true } }}
              dir="ltr"
            /> */}
          </div>

          <div className="mt-5 grid md:grid-cols-[1fr_auto] gap-3 items-end">
            <TextFieldUI
              label="کلید مخفی مرکز (Tenant Secret Key)"
              value={
                loadingTenant
                  ? "در حال دریافت..."
                  : (tenantInfo?.tenantSecretKey ?? "")
              }
              placeholder="—"
              slotProps={{ input: { readOnly: true } }}
              dir="ltr"
            />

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

        {/* سرور هاب تماس */}
        <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-bold text-gray-800 mb-1">
            سرور هاب تماس (Call Hub)
          </h2>
          <p className="text-xs text-gray-500 mb-4">
            آدرس پایه هاب SignalR. اگر آدرس کامل negotiate را وارد کنید، به‌صورت
            خودکار به آدرس هاب تبدیل می‌شود.
          </p>

          <div className="grid md:grid-cols-[1fr_auto_auto_auto] gap-3 items-end">
            <TextFieldUI
              label="آدرس هاب"
              value={hubUrlInput}
              onChange={(value) => setHubUrlInput(value)}
              placeholder={resolveHubUrl()}
              dir="ltr"
            />

            <ButtonUI
              type="button"
              onClick={handleSaveHubUrl}
              className="bg-gray-700! h-[42px]"
            >
              ذخیره آدرس
            </ButtonUI>

            <ButtonUI
              type="button"
              onClick={handleResetHubUrl}
              disabled={!hubUrlOverride}
              className="bg-gray-500! h-[42px]"
            >
              بازگشت به پیش‌فرض
            </ButtonUI>

            <ButtonUI
              type="button"
              onClick={handleTestHub}
              loading={testingHub}
              className="h-[42px]"
            >
              تست اتصال
            </ButtonUI>
          </div>

          <p className="text-xs text-gray-500 mt-3">
            آدرس فعال فعلی:{" "}
            <span className="font-mono text-gray-700" dir="ltr">
              {effectiveHubUrl || "—"}
            </span>
          </p>

          <p className="text-xs text-gray-400 mt-1">
            مثال: {DEFAULT_VOIP_HUB_URL}/negotiate?negotiateVersion=1 به‌صورت خودکار
            به {DEFAULT_VOIP_HUB_URL} تبدیل می‌شود.
          </p>
        </section>
      </div>
    </div>
  );
}
