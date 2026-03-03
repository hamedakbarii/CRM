enum ActivityRecurrence {
  /**
   * نامشخص
   */
  None,
  /**
   * روزانه
   */
  Daily,
  /**
   * هفتگی
   */
  Weekly,
  /**
   * ماهانه
   */
  Monthly,
}

const ActivityRecurrenceLabel = {
  [ActivityRecurrence.None]: "نامشخص",
  [ActivityRecurrence.Daily]: "روزانه",
  [ActivityRecurrence.Weekly]: "هفتگی",
  [ActivityRecurrence.Monthly]: "ماهانه",
} as const;

type IActivityRecurrenceLabel =
  (typeof ActivityRecurrenceLabel)[ActivityRecurrence];

export {
  ActivityRecurrence,
  ActivityRecurrenceLabel,
  type IActivityRecurrenceLabel,
};
