enum ActivityPriorityLevel {
  /**
   * کم
   */
  Low,
  /**
   * متوسط
   */
  Medium,
  /**
   * زیاد
   */
  High,
  /**
   * حیاتی
   */
  Critical,
}

const ActivityPriorityLevelLabel = {
  [ActivityPriorityLevel.Low]: "کم",
  [ActivityPriorityLevel.Medium]: "متوسط",
  [ActivityPriorityLevel.High]: "زیاد",
  [ActivityPriorityLevel.Critical]: "حیاتی",
};

type IActivityPriorityLevelLabel =
  (typeof ActivityPriorityLevelLabel)[ActivityPriorityLevel];

export {
  ActivityPriorityLevel,
  ActivityPriorityLevelLabel,
  type IActivityPriorityLevelLabel,
};
