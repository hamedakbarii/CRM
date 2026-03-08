import { cn } from "@/shared/lib";

import { TooltipUI } from "@/shared/ui/tooltipUI";

import { SoftwareStatus } from "@/shared/constants/enums/softwareStatus";

interface StageStatusProps {
  lastStage: SoftwareStatus;
  label: string;
  icon: React.ReactNode;
  isDone: boolean;
}

export const StageStatus = ({ lastStage, label, icon }: StageStatusProps) => {
  return (
    <div className="w-full relative flex items-center justify-evenly">
      <div className="absolute w-full h-3 border border-gray-300 rounded-full overflow-hidden">
        <div
          className={cn(
            "bg-primary transition-all duration-500 ease-in-out h-full rounded-full",
            lastStage === SoftwareStatus.LicenseCreated && "w-1/4",
            lastStage === SoftwareStatus.ClinicCreated && "w-1/2",
            lastStage === SoftwareStatus.DeploymentAndOnboarding && "w-9/12",
            lastStage === SoftwareStatus.InProduction && "w-full"
          )}
        />
      </div>
      <TooltipUI title={label} placement="bottom">
        <div
          className={cn(
            "size-11 border shadow-sm rounded-full flex items-center justify-center z-10",
            lastStage >= SoftwareStatus.LicenseCreated
              ? "bg-primary border-primary"
              : "bg-gray-100 border-gray-50"
          )}
        >
          {icon}
        </div>
      </TooltipUI>
    </div>
  );
};
