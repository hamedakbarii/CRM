enum Permission {
  /**
   * ایجاد تسک
   */
  CreateTask,
  /**
   * آپدیت تسک
   */
  UpdateTask,
  /**
   * حذف تسک خود
   */
  DeleteOwnTask,
  /**
   * حذف همه تسک ها
   */
  DeleteAllTasks,
}

type IPermissionLabelFa = (typeof PermissionLabelFa)[Permission];
type IPermissionLabelEng = (typeof PermissionLabelEng)[Permission];

const PermissionLabelFa = {
  [Permission.CreateTask]: "ایجاد تسک",
  [Permission.UpdateTask]: "آپدیت تسک",
  [Permission.DeleteOwnTask]: "حذف تسک خود",
  [Permission.DeleteAllTasks]: "حذف همه تسک ها",
} as const;

const PermissionLabelEng = {
  [Permission.CreateTask]: "None",
  [Permission.UpdateTask]: "User",
  [Permission.DeleteOwnTask]: "Admin",
  [Permission.DeleteAllTasks]: "Company",
} as const;

export {
  Permission,
  PermissionLabelFa,
  PermissionLabelEng,
  IPermissionLabelFa,
  IPermissionLabelEng,
};
