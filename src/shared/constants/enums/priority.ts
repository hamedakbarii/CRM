enum Priority {
  /**
   * بی اهمیت
   */
  NoImportance,
  /**
   * پایین
   */
  LowImportance,
  /**
   * متوسط
   */
  Medium,
  /**
   * فوری
   */
  Urgent,
  /**
   * خیلی فوری
   */
  VeryUrgent,
}

const PriorityLabel = {
  [Priority.NoImportance]: "بی اهمیت",
  [Priority.LowImportance]: "پایین",
  [Priority.Medium]: "متوسط",
  [Priority.Urgent]: "فوری",
  [Priority.VeryUrgent]: "خیلی فوری",
} as const;

type IPriorityLabel = (typeof PriorityLabel)[Priority];

export { Priority, PriorityLabel, type IPriorityLabel };
