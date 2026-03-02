enum AdminRoutes {
  /**
   * داشبورد
   */
  Home = "/",
  /**
   * کاربران
   */
  Users = "/users",
  /**
   * کارمندان
   */
  Employees = "/emloyees",
  /**
   * مشتری
   */
  Customers = "/customers",
  /**
   * جزئیات مشتری
   */
  Customer = "/customers/:customerId",
  /**
   * قرارداد ها
   */
  Contracts = "/contracts",
  /**
   * محصولات
   */
  Products = "/products",
  /**
   * بورد تسک‌ها
   */
  TaskBoards = "/task-boards",
  /**
   * اعضای بورد تسک‌ها
   */
  TaskBoardContributers = "/task-boards/:taskBoardId/contributers",
  /**
   * تسک‌ها
   */
  Tasks = "/task-boards/:taskBoardId/tasks",
}

const AdminRoutesLabel = {
  [AdminRoutes.Home]: "صفحه اصلی",
  [AdminRoutes.Users]: "کاربران",
  [AdminRoutes.Employees]: "کارمندان",
  [AdminRoutes.Customers]: "مشتری",
  [AdminRoutes.Contracts]: "قرارداد ها",
  [AdminRoutes.Products]: "محصولات",
  [AdminRoutes.TaskBoards]: "بورد تسک‌ها",
  [AdminRoutes.TaskBoardContributers]: "اعضای بورد تسک‌ها",
  [AdminRoutes.Tasks]: "تسک‌ها",
} as const;

export { AdminRoutes, AdminRoutesLabel };
