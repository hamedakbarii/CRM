// TODO: Modify enum
enum TaskStatus {
  /**
   * نامشخص
   */
  None,
  /**
   * درحال انجام
   */
  Pending,
  /**
   * انجام شده
   */
  Done,
}

const TaskStatusLabel = {
  [TaskStatus.None]: "نامشخص",
  [TaskStatus.Pending]: "درحال انجام",
  [TaskStatus.Done]: "انجام شده",
} as const;

const TaskStatusColor = {
  [TaskStatus.None]: "#b9b9b9",
  [TaskStatus.Pending]: "#207be4",
  [TaskStatus.Done]: "#1dc84b",
} as const;

type ITaskStatusLabel = (typeof TaskStatusLabel)[TaskStatus];

export { TaskStatus, TaskStatusLabel, TaskStatusColor, type ITaskStatusLabel };
