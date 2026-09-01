import { ActivityStatus } from "@/shared/constants/enums/activityStatus";
import { ActivityPriorityLevel } from "@/shared/constants/enums/activityPriorityLevel";
import { ActivityType } from "@/shared/constants/enums/activityType";

interface IGetCustomerActivityResponse {
  id: number;
  customerId: any;
  customerActivityId: number;
  description: string;
  type: ActivityType;
  employeeId: number;
  employeeFullName: string;
  contractSupportId: number;
  groupName: string | null;
  groupId: number | null;
  contractSupport: {
    contractSupportId: number;
    startDate: string;
    endDate: string;
    isActive: boolean;
    contractName: string;
    contractId: number;
    customerName: string;
  } | null;
  title: string;
  completionTime: string;
  completionHour: string;
  reminderDate: string | null;
  reminderHour: string | null;
  priorityLevel: ActivityPriorityLevel;
  activityStatus: ActivityStatus;
}

export { IGetCustomerActivityResponse };
