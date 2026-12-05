import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import { getAllTenant, getTenant } from "@/features/admin/pages/voip/services";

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
      </div>
    </div>
  );
}
