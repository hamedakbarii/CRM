import { ActivityPriorityLevel } from "@/shared/constants/enums/activityPriorityLevel";
import { ActivityStatus } from "@/shared/constants/enums/activityStatus";
import { ActivityType } from "@/shared/constants/enums/activityType";
import { IPagination } from "@/shared/constants/types";

interface IGetSalesProspectActivitiesParams {
  SalesProspectId?: number;
  EmployeeId?: number;
  Type?: ActivityType;
  ActivityStatus?: ActivityStatus;
  CompletionTime?: string;
  PageNumber?: number;
  PageSize?: number;
  StatusActivity?: ActivityStatus;
}

interface IGetSalesProspectActivitiesResponse {
  list: IList[];
  pagination: IPagination;
  extraData: IExtraData;
}

interface IList {
  SalesProspectActivityId: number;
  description: string;
  type: ActivityType;
  employeeId: number;
  SalesProspectId: number;
  employeeFullName: string;
  contractSupportId: number | null;
  contractSupport: {
    contractSupportId: number;
    startDate: string;
    endDate: string;
    isActive: boolean;
    contractName: string;
    SalesProspectName: string;
    contractId: number;
  } | null;
  title: string;
  completionTime: string;
  completionHour: string;
  reminderDate: string;
  reminderHour: string;
  priorityLevel: ActivityPriorityLevel;
  activityStatus: ActivityStatus;
}

interface IExtraData {
  openCount: number;
  closeCount: number;
}

export {
  IGetSalesProspectActivitiesResponse,
  IGetSalesProspectActivitiesParams,
};
