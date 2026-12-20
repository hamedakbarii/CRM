import type { ILoginResponse } from "@/features/auth/services/models/login";
import { localStoragesName, User } from "@/shared/constants/enums";
import localStorageUtils from "@/shared/lib/utils/localStorage";

export type WorkPlacePrefs = {
  tenantId?: number;
  tenantName?: string;
  userType?: User;
};

export const getWorkPlacePrefs = (): WorkPlacePrefs => {
  try {
    const raw = localStorageUtils.getItem(
      localStoragesName.workPlacePreferencesKey,
    );
    if (!raw) return {};

    // مقدار ممکن است یک‌بار یا دو‌بار JSON شده باشد؛ هر دو حالت پوشش داده می‌شود.
    const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
    return parsed && typeof parsed === "object"
      ? (parsed as WorkPlacePrefs)
      : {};
  } catch {
    return {};
  }
};

export const saveWorkPlacePrefs = (prefs: WorkPlacePrefs) => {
  try {
    localStorageUtils.setItem(
      localStoragesName.workPlacePreferencesKey,
      prefs,
    );
  } catch {
    /* ignore */
  }
};

export const getSelectedTenantName = (
  tenants?: ILoginResponse["tenants"],
): string | null => {
  const prefs = getWorkPlacePrefs();

  const selectedTenant =
    prefs.tenantId !== undefined
      ? tenants?.find((tenant) => tenant.id === prefs.tenantId)
      : undefined;

  if (selectedTenant?.name) return selectedTenant.name;
  if (prefs.tenantName) return prefs.tenantName;

  return tenants?.[0]?.name ?? null;
};
