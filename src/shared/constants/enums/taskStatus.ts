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
}

const TaskStatusLabel = {
  [TaskStatus.Todo]: "برای انجام",
  [TaskStatus.InProgress]: "درحال انجام",
  [TaskStatus.Incomplete]: "ناقص",
  [TaskStatus.Completed]: "انجام شده",
  [TaskStatus.Deleted]: "حذف",
} as const;

const TaskStatusColor = {
  [TaskStatus.Todo]: "#b9b9b9",
  [TaskStatus.InProgress]: "#207be4",
  [TaskStatus.Incomplete]: "#e17100",
  [TaskStatus.Completed]: "#1dc84b",
  [TaskStatus.Deleted]: "#ec003f",
} as const;

type ITaskStatusLabel = (typeof TaskStatusLabel)[TaskStatus];

export { TaskStatus, TaskStatusLabel, TaskStatusColor, type ITaskStatusLabel };
