import { DialogUI } from "@/shared/ui/dialogUI";
import { BadgeUI } from "@/shared/ui/badgeUI";
import { ILicenseData } from "../context/interface";
import { IGetProductModules } from "@/shared/modules/customers/services/models/productModule";
import { getProductModules } from "@/shared/modules/customers/services";
import { useState, useEffect } from "react";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";

interface LicenseModulesModalProps {
  open: boolean;
  onClose: () => void;
  license: ILicenseData | null;
}

export const LicenseModulesModal = ({
  open,
  onClose,
  license,
}: LicenseModulesModalProps) => {
  const [productModules, setProductModules] =
    useState<IGetProductModules | null>(null);
  const [selectedModuleIds, setSelectedModuleIds] = useState<number[]>([]);

  // دریافت تمام ماژول‌های محصول
  const { isPending, onSubmit: fetchProductModules } = useAbortableCall(
    async ({ signal }) => {
      const { data } = await getProductModules({});
      if (!data) {
        setProductModules(null);
        return;
      }
      console.log(data, "12312312312312312");
      setProductModules(data);
      console.log(productModules, "12312312312312312");
      return data;
    },
    (error) => console.log("ERROR_IN_GETTING_PRODUCT_MODULES", error)
  );

  // وقتی ماژول باز شد، داده‌ها را دریافت کن
  useEffect(() => {
    if (open) {
      fetchProductModules();
    }
  }, [open]);

  // مقداردهی اولیه ماژول‌های انتخاب شده از لایسنس
  useEffect(() => {
    if (license?.licenseKeyModules) {
      const moduleIds = license.licenseKeyModules.map((m) => m.moduleId);
      setSelectedModuleIds(moduleIds);
    } else {
      setSelectedModuleIds([]);
    }
  }, [license]);

  // مدیریت تغییر وضعیت چک‌باکس
  const handleModuleToggle = (moduleId: number) => {
    setSelectedModuleIds((prev) =>
      prev.includes(moduleId)
        ? prev.filter((id) => id !== moduleId)
        : [...prev, moduleId]
    );
  };

  // بررسی اینکه آیا ماژول در لایسنس فعال است
  const isModuleSelected = (moduleId: number) => {
    return selectedModuleIds.includes(moduleId);
  };

  return (
    <DialogUI
      open={open}
      title={`ماژول‌های ${license?.productName || "لایسنس"}`}
      onClose={onClose}
      maxWidth="sm"
    >
      <div className="py-4">
        {isPending ? (
          <div className="text-center text-gray-500 py-4">
            در حال دریافت ماژول‌ها...
          </div>
        ) : productModules ? (
          <div className="grid grid-cols-3 gap-2 max-h-[60vh] overflow-y-auto">
            {productModules.map((module) => (
              <div
                key={module.id}
                className={`flex items-center justify-between p-3 border rounded-md transition-colors cursor-pointer col-span-1 ${
                  isModuleSelected(module.id)
                    ? "border-primary bg-primary/5"
                    : "border-gray-200 hover:bg-gray-50"
                }`}
                onClick={() => handleModuleToggle(module.id)}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={isModuleSelected(module.id)}
                    onChange={() => handleModuleToggle(module.id)}
                    className="w-4 h-4 text-primary rounded border-gray-300 focus:ring-primary"
                  />
                  <span className="text-sm text-gray-700">{module.name}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center text-gray-500 py-4">
            ماژولی برای این محصول یافت نشد.
          </div>
        )}
      </div>
    </DialogUI>
  );
};
