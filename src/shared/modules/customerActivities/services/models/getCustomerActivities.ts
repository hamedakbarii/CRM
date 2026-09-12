import { ActivityPriorityLevel } from "@/shared/constants/enums/activityPriorityLevel";
import { ActivityStatus } from "@/shared/constants/enums/activityStatus";
import { ActivityType } from "@/shared/constants/enums/activityType";
import { IPagination } from "@/shared/constants/types";

interface IGetCustomerActivitiesParams {
  CustomerId?: number;
  EmployeeId?: number;
  Type?: ActivityType;
  ActivityStatus?: ActivityStatus;
  CompletionTime?: string;
  PageNumber?: number;
  PageSize?: number;
  StatusActivity?: ActivityStatus;
}

interface IGetCustomerActivitiesResponse {
  list: IList[];
  pagination: IPagination;
  extraData: IExtraData;
}

interface IList {
  recordType: any;
  id: number;
  customerActivityId: number;
  description: string;
  type: ActivityType;
  employeeId: number;
  customerId: number;
  employeeFullName: string;
  contractSupportId: number | null;
  contractSupport: {
    contractSupportId: number;
    startDate: string;
    endDate: string;
    isActive: boolean;
    contractName: string;
    customerName: string;
    contractId: number;
  } | null;
  title: string;
  completionTime: string;
  completionHour: string;
  reminderDate: string;
  reminderHour: string;
  priorityLevel: ActivityPriorityLevel;
  activityStatus: {
    label: string;
    key: number;
  };
  recordTypeId: number;
}

interface IExtraData {
  openCount: number;
  closeCount: number;
}

export { IGetCustomerActivitiesParams, IGetCustomerActivitiesResponse };
