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
}

const ActivityPriorityLevelLabel = {
  [ActivityPriorityLevel.Low]: "کم",
  [ActivityPriorityLevel.Medium]: "متوسط",
  [ActivityPriorityLevel.High]: "زیاد",
};

type IActivityPriorityLevelLabel =
  (typeof ActivityPriorityLevelLabel)[ActivityPriorityLevel];

export {
  ActivityPriorityLevel,
  ActivityPriorityLevelLabel,
  type IActivityPriorityLevelLabel,
};
