import { useMemo } from "react";

import { ToShamsiDate } from "@/shared/lib/helper/dateTimeHelper";
import { cn } from "@/shared/lib";

import { PopoverCol } from "@/shared/ui/popoverCol";

import {
  ISoftwareStatusLabel,
  SoftwareStatus,
  SoftwareStatusLabel,
} from "@/shared/constants/enums/softwareStatus";

import { ICONS } from "@/shared/constants/icons";
import { IGetCustomerResponse } from "../../../services/models/getCustomer";

interface SoftwareStatusStageProps {
  customer: IGetCustomerResponse | null;
}

interface StageCardProps {
  updatedAt?: string;
  label: string;
  description: string;
  themeColor: string;
  icon: React.ReactNode;
}

interface IStageAttr {
  label: ISoftwareStatusLabel;
  description: string;
  themeColor: string;
  updatedAt?: string;
  icon: React.ReactNode;
  isDone: boolean;
}

const softwareStatusEnumArray = Object.entries(SoftwareStatus).filter(
  ([, v]) => typeof v === "number",
);
// TODO: Find a solution to omit some properties of an enum
const passedStagesAttrs: Record<number, IStageAttr> = {
  [SoftwareStatus.StartupServer]: {
    label: SoftwareStatusLabel[SoftwareStatus.StartupServer],
    description: "برای تست (توسط مدیریت تغییر کند)",
    themeColor: "bg-yellow-200",
    icon: <ICONS.Server className="size-5  text-yellow-600" />,
    isDone: false,
  },
  [SoftwareStatus.LicenseCreated]: {
    label: SoftwareStatusLabel[SoftwareStatus.LicenseCreated],
    description: "برای تست (توسط مدیریت تغییر کند)",
    themeColor: "bg-green-200",
    icon: <ICONS.License className="size-5 text-green-600" />,
    isDone: false,
  },
  [SoftwareStatus.ClinicCreated]: {
    label: SoftwareStatusLabel[SoftwareStatus.ClinicCreated],
    description: "برای تست (توسط مدیریت تغییر کند)",
    themeColor: "bg-purple-200",
    icon: <ICONS.Hospital className="size-5 text-purple-600" />,
    isDone: false,
  },
  [SoftwareStatus.DeploymentAndOnboarding]: {
    label: SoftwareStatusLabel[SoftwareStatus.DeploymentAndOnboarding],
    description: "برای تست (توسط مدیریت تغییر کند)",
    themeColor: "bg-amber-200",
    icon: <ICONS.Feature className="size-5 text-amber-600" />,
    isDone: false,
  },
  [SoftwareStatus.TrainingCompleted]: {
    label: SoftwareStatusLabel[SoftwareStatus.TrainingCompleted],
    description: "برای تست (توسط مدیریت تغییر کند)",
    themeColor: "bg-lime-200",
    icon: <ICONS.Teach className="size-5 text-lime-600" />,
    isDone: false,
  },
  [SoftwareStatus.TestingStarted]: {
    label: SoftwareStatusLabel[SoftwareStatus.TestingStarted],
    description: "برای تست (توسط مدیریت تغییر کند)",
    themeColor: "bg-fuchsia-200",
    icon: <ICONS.Test className="size-5 text-fuchsia-600" />,
    isDone: false,
  },
  [SoftwareStatus.InProduction]: {
    label: SoftwareStatusLabel[SoftwareStatus.InProduction],
    description: "برای تست (توسط مدیریت تغییر کند)",
    themeColor: "bg-blue-200",
    icon: <ICONS.Users className="size-5 text-blue-600" />,
    isDone: false,
  },
};
const todoStagesAttrs: Record<number, IStageAttr> = {
  [SoftwareStatus.StartupServer]: {
    label: SoftwareStatusLabel[SoftwareStatus.StartupServer],
    description: "برای تست (توسط مدیریت تغییر کند)",
    themeColor: "bg-gray-200",
    icon: <ICONS.Server className="size-5 text-gray-400" />,
    isDone: false,
  },
  [SoftwareStatus.LicenseCreated]: {
    label: SoftwareStatusLabel[SoftwareStatus.LicenseCreated],
    description: "برای تست (توسط مدیریت تغییر کند)",
    themeColor: "bg-gray-200",
    icon: <ICONS.License className="size-5 text-gray-400" />,
    isDone: false,
  },
  [SoftwareStatus.ClinicCreated]: {
    label: SoftwareStatusLabel[SoftwareStatus.ClinicCreated],
    description: "برای تست (توسط مدیریت تغییر کند)",
    themeColor: "bg-gray-200",
    icon: <ICONS.Hospital className="size-5 text-gray-400" />,
    isDone: false,
  },
  [SoftwareStatus.DeploymentAndOnboarding]: {
    label: SoftwareStatusLabel[SoftwareStatus.DeploymentAndOnboarding],
    description: "برای تست (توسط مدیریت تغییر کند)",
    themeColor: "bg-gray-200",
    icon: <ICONS.Feature className="size-5 text-gray-400" />,
    isDone: false,
  },
  [SoftwareStatus.TrainingCompleted]: {
    label: SoftwareStatusLabel[SoftwareStatus.TrainingCompleted],
    description: "برای تست (توسط مدیریت تغییر کند)",
    themeColor: "bg-gray-200",
    icon: <ICONS.Teach className="size-5 text-gray-400" />,
    isDone: false,
  },
  [SoftwareStatus.TestingStarted]: {
    label: SoftwareStatusLabel[SoftwareStatus.TestingStarted],
    description: "برای تست (توسط مدیریت تغییر کند)",
    themeColor: "bg-gray-200",
    icon: <ICONS.Test className="size-5 text-gray-400" />,
    isDone: false,
  },
  [SoftwareStatus.InProduction]: {
    label: SoftwareStatusLabel[SoftwareStatus.InProduction],
    description: "برای تست (توسط مدیریت تغییر کند)",
    themeColor: "bg-gray-200",
    icon: <ICONS.Users className="size-5 text-gray-400" />,
    isDone: false,
  },
};

const defaultStages = softwareStatusEnumArray
  .slice(0, softwareStatusEnumArray.length - 2)
  .map(([, v]) => ({ ...todoStagesAttrs[v], stage: v })) as (IStageAttr & {
  stage: SoftwareStatus;
})[];

export const SoftwareStatusStage = ({ customer }: SoftwareStatusStageProps) => {
  const stages = useMemo(() => {
    if (!customer) return null;

    const passedStages = Object.fromEntries(
      customer.softwareStatus.map((item) => [
        item.softwareStatus,
        { updatedAt: item.updateDate },
      ]),
    ) as Record<SoftwareStatus, { updatedAt: string }>;

    const result = defaultStages.map((s) => {
      const target = passedStages[s.stage];

      if (!target) return s;

      const targetStageAttrs = passedStagesAttrs[s.stage];
      if (!targetStageAttrs) return s;

      const newObj = {
        ...targetStageAttrs,
        updatedAt: target.updatedAt,
        isDone: true,
      } as IStageAttr & { stage: SoftwareStatus };

      return newObj;
    });

    return result;
  }, [customer]);

  return (
    <div className="p-4">
      <div className="w-full relative flex items-center justify-between"></div>
      <div className="relative">
        <div className="hidden lg:block absolute w-full top-[5%] -translate-y-[5%] z-0 h-3 bg-gray-100/80 rounded-full overflow-hidden" />
        <div className="flex flex-wrap justify-between gap-3">
          {stages?.map((s) => (
            <StageCard
              key={s.stage}
              label={s.label}
              themeColor={s.themeColor}
              description={s.description}
              updatedAt={s.updatedAt}
              icon={s.icon}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

const StageCard = ({
  description,
  label,
  themeColor,
  updatedAt,
  icon,
}: StageCardProps) => {
  return (
    <div className="flex flex-col items-center gap-6">
      <div
        className={cn(
          "rounded-full size-10 flex justify-center items-center z-10",
          themeColor,
        )}
      >
        {icon}
      </div>

      <div
        className={cn("p-3 min-h-44 rounded-sm space-y-3 max-w-xs", themeColor)}
      >
        <p className="text-xs font-semibold mr-2 mt-1">
          {updatedAt
            ? `تاریخ انجام: ${ToShamsiDate(updatedAt, "fullDate")}`
            : "در دست اقدام..."}
        </p>
        <div className="h-2/3 flex flex-col items-center gap-2 bg-gray-50 rounded-md p-2 py-3">
          <p className="text-center text-sm font-semibold">{label}</p>

          <PopoverCol title={description} className="text-xs text-slate-500" />
        </div>
      </div>
    </div>
  );
};
