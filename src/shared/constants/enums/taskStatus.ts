enum TaskStatus {
  /**
   * برای انجام
   */
  Todo,
  /**
   * درحال انجام
   */
  Doing,
  /**
   * انجام شده
   */
  Done,
}

const TaskStatusLabel = {
  [TaskStatus.Todo]: "برای انجام",
  [TaskStatus.Doing]: "درحال انجام",
  [TaskStatus.Done]: "انجام شده",
} as const;

const TaskStatusColor = {
  [TaskStatus.Todo]: "#b9b9b9",
  [TaskStatus.Doing]: "#207be4",
  [TaskStatus.Done]: "#1dc84b",
} as const;

type ITaskStatusLabel = (typeof TaskStatusLabel)[TaskStatus];

export { TaskStatus, TaskStatusLabel, TaskStatusColor, type ITaskStatusLabel };
