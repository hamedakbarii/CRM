import { ActivityStatus } from "@/shared/constants/enums/activityStatus";
import { ActivityPriorityLevel } from "@/shared/constants/enums/activityPriorityLevel";
import { ActivityType } from "@/shared/constants/enums/activityType";

export interface ICreateCustomerActivityBody {
  title: string;
  description?: string;
  type: ActivityType;
  completionTime: string;
  completionHour: string;
  reminderDate?: string;
  reminderHour?: string;
  activityStatus: ActivityStatus;
  priorityLevel: ActivityPriorityLevel;
  

  employeeId?: number;
  groupId?: number;
  
  contractSupportId?: number;
}