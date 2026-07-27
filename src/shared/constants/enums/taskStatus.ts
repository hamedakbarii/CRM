enum TaskStatus {
  /**
   * برای انجام
   */
  Pending,
  /**
   * درحال انجام
   */
  InProgress,
  /**
   * ناقص
   */
  Incomplete,
  /**
   * نیاز به اصلاح مجدد
   */
  NeedsToBeRevisedAgain,
  /**
   * انجام شده
   */
  Completed,
  /**
   * حذف شده
   */
  Deleted,
  /**
   * در انتظار آپدیت
   */
  WaitForUpdate,
}

const TaskStatusLabel = {
  [TaskStatus.Pending]: "برای انجام",
  [TaskStatus.InProgress]: "درحال انجام",
  [TaskStatus.Incomplete]: "ناقص",
  [TaskStatus.NeedsToBeRevisedAgain]: "نیاز به اصلاح مجدد",
  [TaskStatus.Completed]: "انجام شده",
  [TaskStatus.Deleted]: "حذف",
  [TaskStatus.WaitForUpdate]: "در انتظار آپدیت",
} as const;

const TaskStatusColor = {
  [TaskStatus.Pending]: "#d1d5dc",
  [TaskStatus.InProgress]: "#51a2ff",
  [TaskStatus.Incomplete]: "#ffb900",
  [TaskStatus.NeedsToBeRevisedAgain]: "#8A2BE2",
  [TaskStatus.Completed]: "#7bf1a8 ",
  [TaskStatus.Deleted]: "#ff637e",
  [TaskStatus.WaitForUpdate]: "#000",
} as const;

type ITaskStatusLabel = (typeof TaskStatusLabel)[TaskStatus];

export { TaskStatus, TaskStatusLabel, TaskStatusColor, type ITaskStatusLabel };
