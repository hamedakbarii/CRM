enum TaskStatus {
  /**
   * برای انجام
   */
  Todo,
  /**
   * درحال انجام
   */
  InProgress,
  /**
   * ناقص
   */
  Incomplete,
  /**
   * انجام شده
   */
  Completed,
  /**
   * حذف شده
   */
  Deleted,
  /**
   * نیاز به اصلاح مجدد
   */
  NeedsToBeRevisedAgain,
}

const TaskStatusLabel = {
  [TaskStatus.Todo]: "برای انجام",
  [TaskStatus.InProgress]: "درحال انجام",
  [TaskStatus.Incomplete]: "ناقص",
  [TaskStatus.NeedsToBeRevisedAgain]: "نیاز به اصلاح مجدد",
  [TaskStatus.Completed]: "انجام شده",
  [TaskStatus.Deleted]: "حذف",
} as const;

const TaskStatusColor = {
  [TaskStatus.Todo]: "#d1d5dc",
  [TaskStatus.InProgress]: "#51a2ff",
  [TaskStatus.Incomplete]: "#ffb900",
  [TaskStatus.NeedsToBeRevisedAgain]: "#8A2BE2",
  [TaskStatus.Completed]: "#7bf1a8 ",
  [TaskStatus.Deleted]: "#ff637e",
} as const;

type ITaskStatusLabel = (typeof TaskStatusLabel)[TaskStatus];

export { TaskStatus, TaskStatusLabel, TaskStatusColor, type ITaskStatusLabel };
