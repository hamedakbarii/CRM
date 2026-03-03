enum Priority {
  /**
   * پایین
   */
  Low,
  /**
   * متوسط
   */
  Medium,
  /**
   * بالا
   */
  High,
  /**
   * حیاتی
   */
  Critical,
}

const PriorityLabel = {
  [Priority.Low]: "پایین",
  [Priority.Medium]: "متوسط",
  [Priority.High]: "بالا",
  [Priority.Critical]: "حیاتی",
} as const;

type IPriorityLabel = (typeof PriorityLabel)[Priority];

export { Priority, PriorityLabel, type IPriorityLabel };
