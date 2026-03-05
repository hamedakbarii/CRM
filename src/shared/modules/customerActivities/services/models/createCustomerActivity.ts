import { ActivityCallStatus } from "@/shared/constants/enums/activityCallStatus";
import { ActivityPriorityLevel } from "@/shared/constants/enums/activityPriorityLevel";
import { ActivityType } from "@/shared/constants/enums/activityType";

export interface ICreateCustomerActivityBody {
  title: string;
  description: string;
  type: ActivityType;
  scheduledAt: string;
  completionTime: string;
  completionHour: string;
  reminderDate: string;
  reminderHour: string;
  callStatus: ActivityCallStatus;
  priorityLevel: ActivityPriorityLevel;
  employeeId: number;
  contractSupportId?: number;
}
