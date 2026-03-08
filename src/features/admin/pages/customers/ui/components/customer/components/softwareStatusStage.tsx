import { useMemo } from "react";

import { ToShamsiDate } from "@/shared/lib/helper/dateTimeHelper";
import { cn } from "@/shared/lib";

import { PopoverCol } from "@/shared/ui/popoverCol";

import { useCustomersCtx } from "../../../context/hooks";

import {
  ISoftwareStatusLabel,
  SoftwareStatus,
  SoftwareStatusLabel,
} from "@/shared/constants/enums/softwareStatus";

import { ICONS } from "@/shared/constants/icons";
// import { StageStatus } from "./stageStatus";

interface StageCardProps {
  updatedAt?: string;
  label: string;
  description: string;
  themeColor: string;
}

interface IStageAttr {
  label: ISoftwareStatusLabel;
  description: string;
  themeColor: string;
  icon: React.ReactNode;
  updatedAt?: string;
  isDone: boolean;
}

const softwareStatusEnumArray = Object.entries(SoftwareStatus).filter(
  ([, v]) => typeof v === "number"
);
// TODO: Find a solution to omit some properties of an enum
const stagesAttrs: Record<number, IStageAttr> = {
  [SoftwareStatus.LicenseCreated]: {
    label: SoftwareStatusLabel[SoftwareStatus.LicenseCreated],
    description: "برای تست (توسط مدیریت تغییر کند)",
    themeColor: "bg-green-200",
    icon: <ICONS.License className="size-5 text-green-400" />,
    isDone: false,
  },
  [SoftwareStatus.ClinicCreated]: {
    label: SoftwareStatusLabel[SoftwareStatus.ClinicCreated],
    description: "برای تست (توسط مدیریت تغییر کند)",
    themeColor: "bg-action/20",
    icon: <ICONS.Hospital className="size-5 text-action" />,
    isDone: false,
  },
  [SoftwareStatus.DeploymentAndOnboarding]: {
    label: SoftwareStatusLabel[SoftwareStatus.DeploymentAndOnboarding],
    description: "برای تست (توسط مدیریت تغییر کند)",
    themeColor: "bg-amber-200",
    icon: <ICONS.Feature className="size-5 text-amber-400" />,
    isDone: false,
  },
  [SoftwareStatus.TrainingCompleted]: {
    label: SoftwareStatusLabel[SoftwareStatus.TrainingCompleted],
    description: "برای تست (توسط مدیریت تغییر کند)",
    themeColor: "bg-lime-200",
    icon: <ICONS.Teach className="size-5 text-lime-400" />,
    isDone: false,
  },
  [SoftwareStatus.TestingStarted]: {
    label: SoftwareStatusLabel[SoftwareStatus.TestingStarted],
    description: "برای تست (توسط مدیریت تغییر کند)",
    themeColor: "bg-fuchsia-200",
    icon: <ICONS.Test className="size-5 text-fuchsia-400" />,
    isDone: false,
  },
  [SoftwareStatus.InProduction]: {
    label: SoftwareStatusLabel[SoftwareStatus.InProduction],
    description: "برای تست (توسط مدیریت تغییر کند)",
    themeColor: "bg-primary/20",
    icon: <ICONS.Hospital className="size-5 text-primary" />,
    isDone: false,
  },
};
const defaultStages = softwareStatusEnumArray
  .slice(0, softwareStatusEnumArray.length - 2)
  .map(([, v]) => ({ ...stagesAttrs[v], stage: v })) as (IStageAttr & {
  stage: SoftwareStatus;
})[];

export const SoftwareStatusStage = () => {
  const {
    states: { customer },
  } = useCustomersCtx();

  const stages = useMemo(() => {
    if (!customer) return null;

    const passedStages = Object.fromEntries(
      customer.softwareStatus.map((item) => [
        item.softwareStatus,
        { updatedAt: item.updateDate },
      ])
    ) as Record<SoftwareStatus, { updatedAt: string }>;

    const result = defaultStages.map((s) => {
      const exist = passedStages[s.stage];

      if (!exist) return s;

      const newObj = { ...s, updatedAt: exist.updatedAt, isDone: true };

      return newObj;
    });

    const lastStage = customer.softwareStatus.reduce((lastStage, current) => {
      const isGreater = current.softwareStatus > lastStage;

      if (isGreater) return current.softwareStatus;

      return lastStage;
    }, SoftwareStatus.LicenseCreated);

    return {
      lastStage,
      stages: result,
    };
  }, [customer]);

  return (
    <div className="p-4">
      <div className="flex justify-between gap-3">
        {stages &&
          stages.stages.map((s) => (
            <>
              {/* <StageStatus
                lastStage={stages.lastStage}
                label={s.label}
                icon={s.icon}
                isDone={s.isDone}
              /> */}
              <StageCard {...s} />
            </>
          ))}
      </div>
    </div>
  );
};

const StageCard = ({
  description,
  label,
  themeColor,
  updatedAt,
}: StageCardProps) => {
  return (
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
  );
};
