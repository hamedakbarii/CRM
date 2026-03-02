// TODO: Modify enum
enum Priority {
  /**
   * نامشخص
   */
  None,
  /**
   * فوری
   */
  Immediate,
  /**
   * متوسط
   */
  Regular,
  /**
   * کم اهمیت
   */
  NotImportant,
}

const PriorityLabel = {
  [Priority.None]: "نامشخص",
  [Priority.Immediate]: "فوری",
  [Priority.Regular]: "متوسط",
  [Priority.NotImportant]: "کم اهمیت",
} as const;

type IPriorityLabel = (typeof PriorityLabel)[Priority];

export { Priority, PriorityLabel, type IPriorityLabel };
