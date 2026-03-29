import { DialogUI } from "@/shared/ui/dialogUI";
import { BadgeUI } from "@/shared/ui/badgeUI";
import { ILicenseData } from "../context/interface";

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
  return (
    <DialogUI
      open={open}
      title={`ماژول‌های ${license?.productName || "لایسنس"}`}
      onClose={onClose}
      maxWidth="sm"
    >
      <div className="py-4">
        {license && license.licenseKeyModules && license.licenseKeyModules.length > 0 ? (
          <div className="grid grid-cols-1 gap-2 max-h-[60vh] overflow-y-auto">
            {license.licenseKeyModules.map((module) => (
              <div
                key={module.id}
                className="flex items-center justify-between p-2 border border-gray-200 rounded-md hover:bg-gray-50 transition-colors"
              >
                <span className="text-sm text-gray-700">{module.moduleName}</span>
                
                <BadgeUI label={String(module.moduleId)} varriant="success" />
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center text-gray-500 py-4">
            ماژولی برای این لایسنس یافت نشد.
          </div>
        )}
      </div>
    </DialogUI>
  );
};