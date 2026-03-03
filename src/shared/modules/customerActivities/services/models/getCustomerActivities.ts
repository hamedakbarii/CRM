import { ActivityRecurrence } from "@/shared/constants/enums/activityRecurrence";
import { ActivityType } from "@/shared/constants/enums/activityType";
import { IPagination } from "@/shared/constants/types";

interface IGetCustomerActivitiesParams {
  CustomerId?: number;
  PageNumber?: number;
  PageSize?: number;
}

interface IGetCustomerActivitiesResponse {
  list: IList[];
  pagination: IPagination;
}

interface IList {
  customerActivityId: number;
  description: string;
  type: ActivityType;
  scheduledAt: string;
  recurrence: ActivityRecurrence;
  employeeId: number;
  employeeFullName: string;
  contractSupportId: number;
  customerFullName: string;
  customerId: number;
  contractSupport: {
    contractSupportId: number;
    startDate: string;
    endDate: string;
    isActive: boolean;
    contractName: string;
    contractId: number;
  };
}

export { IGetCustomerActivitiesParams, IGetCustomerActivitiesResponse };
