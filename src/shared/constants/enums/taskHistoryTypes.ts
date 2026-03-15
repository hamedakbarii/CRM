enum TaskHistoryTypes {
  /**
   * سایر
   */
  Others,
  /**
   * تسک
   */
  Task,
  /**
   * فایل تسک
   */
  TaskFile,
}

const TaskHistoryTypesLabel = {
  [TaskHistoryTypes.Others]: "سایر",
  [TaskHistoryTypes.Task]: "تسک",
  [TaskHistoryTypes.TaskFile]: "فایل تسک",
};

type ITaskHistoryTypesLabel = (typeof TaskHistoryTypesLabel)[TaskHistoryTypes];

export { TaskHistoryTypes, TaskHistoryTypesLabel, ITaskHistoryTypesLabel };
