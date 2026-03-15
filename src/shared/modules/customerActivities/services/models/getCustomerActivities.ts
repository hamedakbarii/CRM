import { ActivityStatus } from "@/shared/constants/enums/activityStatus";
import { ActivityType } from "@/shared/constants/enums/activityType";
import { IPagination } from "@/shared/constants/types";

interface IGetCustomerActivitiesParams {
  CustomerId?: number;
  Employee?: number;
  Type?: ActivityType;
  Status?: ActivityStatus;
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
  employeeId: number;
  customerId: number;
  customerFullName: number;
  employeeFullName: string;
  contractSupportId: number | null;
  contractSupport: {
    contractSupportId: number;
    startDate: string;
    endDate: string;
    isActive: boolean;
    contractName: string;
    contractId: number;
  } | null;
}

export { IGetCustomerActivitiesParams, IGetCustomerActivitiesResponse };
