import { ActivityStatus } from "@/shared/constants/enums/activityStatus";
import { ActivityPriorityLevel } from "@/shared/constants/enums/activityPriorityLevel";
import { ActivityType } from "@/shared/constants/enums/activityType";

interface IGetCustomerActivityResponse {
  id: number;
  title: string;
  description: string;
  type: ActivityType;
  scheduledAt: string;
  completionTime: string;
  completionHour: string;
  reminderDate: string;
  reminderHour: string;
  activityStatus: ActivityStatus;
  priorityLevel: ActivityPriorityLevel;
  employeeId: number;
  contractSupportId: number | null;
}

export { IGetCustomerActivityResponse };
