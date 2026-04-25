import { DialogUI } from "@/shared/ui/dialogUI";
import { ILicenseData } from "../context/interface";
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
    useState<any | null>(null);
  const [selectedModuleIds, setSelectedModuleIds] = useState<number[]>([]);

  // دریافت تمام ماژول‌های محصول
  const { isPending, onSubmit: fetchProductModules } = useAbortableCall(
    async () => {
      const { data } = await getProductModules({});
      if (!data) {
        setProductModules(null);
        return;
      }
      setProductModules(data);
      return data;
    },
    (error) => console.log("ERROR_IN_GETTING_PRODUCT_MODULES", error)
  );

  // وقتی ماژول باز شد، داده‌ها را دریافت کن
  useEffect(() => {
    if (open) {
      fetchProductModules({});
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
  // const handleModuleToggle = (moduleId: number) => {
  //   setSelectedModuleIds((prev) =>
  //     prev.includes(moduleId)
  //       ? prev.filter((id) => id !== moduleId)
  //       : [...prev, moduleId]
  //   );
  // };

  // بررسی اینکه آیا ماژول در لایسنس فعال است
  const isModuleSelected = (moduleId: number) => {
    return selectedModuleIds.includes(moduleId);
  };

  // تقسیم ماژول‌ها به دو بخش
  const baseModules = productModules?.filter((module) => (module.id >= 0 && module.id <= 27) || module.id === 29 || module.id === 33);
  const extraModules = productModules?.filter(((module) => (module.id > 27) && module.id !== 29 && module.id !== 33));

  return (
    <DialogUI
      open={open}
      title={`ماژول‌های ${license?.productName || "لایسنس"}`}
      onClose={onClose}
      maxWidth="lg"
    >
      <div className="py-4">
        {isPending ? (
          <div className="text-center text-gray-500 py-4">
            در حال دریافت ماژول‌ها...
          </div>
        ) : productModules ? (
          <div className="space-y-6 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar flex gap-3">

            {/* بخش ۱: ماژول‌های پایه */}
            <div className="flex-2">
              <h3 className="text-sm font-bold text-gray-800 mb-3 border-b pb-2">
                ماژول‌های پایه
              </h3>
              {baseModules && baseModules.length > 0 ? (
                <div className="grid grid-cols-2 gap-2">
                  {baseModules.map((module) => (
                    <div
                      key={module.id}
                      className={`flex items-center justify-between p-3 border rounded-md transition-colors cursor-pointer col-span-1 max-h-5 ${isModuleSelected(module.id)
                        ? "border-primary bg-primary/5"
                        : "border-gray-200 hover:bg-gray-50"
                        }`}
                    // onClick={() => handleModuleToggle(module.id)}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={isModuleSelected(module.id)}
                          // onChange={() => handleModuleToggle(module.id)}

                          className="w-4 h-4 text-primary rounded border-gray-300 focus:ring-primary pointer-events-none"
                        />
                        <span className="text-sm text-gray-700">{module.name}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-gray-400">ماژول پایه‌ای یافت نشد.</p>
              )}
            </div>

            {/* بخش ۲: ماژول‌های اضافی */}
            <div className="flex-1">
              <h3 className="text-sm font-bold text-gray-800 mb-3 border-b pb-2">
                ماژول‌های تکمیلی / اضافی
              </h3>
              {extraModules && extraModules.length > 0 ? (
                <div className="grid grid-cols-1 gap-2">
                  {extraModules.map((module) => (
                    <div
                      key={module.id}
                      className={`flex items-center justify-between p-3 border rounded-md transition-colors cursor-pointer col-span-1 max-h-5 ${isModuleSelected(module.id)
                        ? "border-primary bg-primary/5"
                        : "border-gray-200 hover:bg-gray-50"
                        }`}
                    // onClick={() => handleModuleToggle(module.id)}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={isModuleSelected(module.id)}

                          // onChange={() => handleModuleToggle(module.id)}
                          className="w-4 h-4 text-primary rounded border-gray-300 focus:ring-primary pointer-events-none"
                        />
                        <span className="text-sm text-gray-700">{module.name}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-gray-400">ماژول اضافی‌ای یافت نشد.</p>
              )}
            </div>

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