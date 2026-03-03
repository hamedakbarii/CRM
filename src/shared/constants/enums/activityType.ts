enum ActivityType {
  /**
   * تماس
   */
  Call = 1,
  /**
   * ایمیل
   */
  Email,
  /**
   * حضوری
   */
  Visit,
  /**
   * پیگیری
   */
  FollowUp,
}

const ActivityTypeLabel = {
  [ActivityType.Call]: "تماس",
  [ActivityType.Email]: "ایمیل",
  [ActivityType.Visit]: "حضوری",
  [ActivityType.FollowUp]: "پیگیری",
} as const;

type IActivityTypeLabel = (typeof ActivityTypeLabel)[ActivityType];

export { ActivityType, ActivityTypeLabel, type IActivityTypeLabel };
