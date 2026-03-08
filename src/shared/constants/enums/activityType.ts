enum ActivityType {
  Call,
  Task,
}

const ActivityTypeLabel = {
  [ActivityType.Call]: "تماس",
  [ActivityType.Task]: "وظیفه",
} as const;

type IActivityTypeLabel = (typeof ActivityTypeLabel)[ActivityType];

export { ActivityType, ActivityTypeLabel, type IActivityTypeLabel };
