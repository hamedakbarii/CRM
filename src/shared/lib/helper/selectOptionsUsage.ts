import localStorageUtils from "@/shared/lib/utils/localStorage";
import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";

type OptionValue = string | number;

interface IOptionUsage {
  value: OptionValue;
  label: string;
  count: number;
  lastUsedAt: number;
}

type IOptionUsageHistory = Record<string, IOptionUsage>;

const getUsageHistory = (storageKey: string): IOptionUsageHistory => {
  const stored = localStorageUtils.getItem(storageKey);
  return stored && typeof stored === "object" ? stored : {};
};

const compareUsage = (a: IOptionUsage, b: IOptionUsage) =>
  b.count - a.count || b.lastUsedAt - a.lastUsedAt;

/**
 * تعداد استفاده و زمان آخرین انتخاب گزینه‌های جدید را در localStorage ذخیره می‌کند.
 * فقط گزینه‌هایی که نسبت به انتخاب قبلی اضافه شده‌اند شمارش می‌شوند.
 */
const registerOptionUsage = <T extends OptionValue>(
  storageKey: string,
  selectedOptions: IAutoCompleteUIOptions<string, T>[],
  previousOptions: IAutoCompleteUIOptions<string, T>[] = [],
) => {
  const previousValues = new Set(
    previousOptions.map((option) => String(option.value)),
  );
  const history = getUsageHistory(storageKey);
  const now = Date.now();
  let hasChanges = false;

  selectedOptions.forEach((option) => {
    const key = String(option.value);
    if (previousValues.has(key)) return;

    const previousUsage = history[key];
    history[key] = {
      value: option.value,
      label: option.label,
      count: (previousUsage?.count ?? 0) + 1,
      lastUsedAt: now,
    };
    hasChanges = true;
  });

  if (hasChanges) localStorageUtils.setItem(storageKey, history);
};

/**
 * گزینه‌های پرکاربرد/آخرین انتخاب‌شده را به ابتدای لیست منتقل می‌کند.
 * گزینه‌های ذخیره‌شده‌ای که در صفحه فعلی سرور نیستند هم به ابتدای لیست اضافه می‌شوند
 * تا مستقل از صفحه‌بندی سمت سرور همیشه در دسترس باشند.
 */
const applyUsageOrder = <T extends OptionValue>(
  storageKey: string,
  options: IAutoCompleteUIOptions<string, T>[],
  usedOptionsLimit = 5,
) => {
  const history = getUsageHistory(storageKey);
  const loadedValues = new Set(options.map((option) => String(option.value)));

  const usedOptions = Object.entries(history)
    .filter(([key]) => !loadedValues.has(key))
    .sort(([, a], [, b]) => compareUsage(a, b))
    .slice(0, usedOptionsLimit)
    .map(([, usage]) => ({
      label: usage.label,
      value: usage.value as T,
    }));

  const sortedOptions = [...options].sort((a, b) => {
    const aUsage = history[String(a.value)];
    const bUsage = history[String(b.value)];

    if (!aUsage && !bUsage) return 0;
    if (!aUsage) return 1;
    if (!bUsage) return -1;

    return compareUsage(aUsage, bUsage);
  });

  return [...usedOptions, ...sortedOptions];
};

export { applyUsageOrder, registerOptionUsage };
