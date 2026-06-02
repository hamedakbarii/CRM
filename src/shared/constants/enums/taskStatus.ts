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
   * در انتظار آپدیت
   */
  WaitForUpdate,
}

const TaskStatusLabel = {
  [TaskStatus.Todo]: "برای انجام",
  [TaskStatus.InProgress]: "درحال انجام",
  [TaskStatus.Incomplete]: "ناقص",
  [TaskStatus.Completed]: "انجام شده",
  [TaskStatus.Deleted]: "حذف",
  [TaskStatus.WaitForUpdate]: "در انتظار آپدیت",
} as const;

const TaskStatusColor = {
  [TaskStatus.Todo]: "#d1d5dc",
  [TaskStatus.InProgress]: "#51a2ff",
  [TaskStatus.Incomplete]: "#ffb900",
  [TaskStatus.Completed]: "#7bf1a8 ",
  [TaskStatus.Deleted]: "#ff637e",
  [TaskStatus.WaitForUpdate]: "#000",
} as const;

type ITaskStatusLabel = (typeof TaskStatusLabel)[TaskStatus];

export { TaskStatus, TaskStatusLabel, TaskStatusColor, type ITaskStatusLabel };
