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
   * قرارداد ها
   */
  Contracts = "/contracts",
  /**
   * محصولات
   */
  Products = "/products",
  /**
   * قرارداد پشتیبانی
   */
  SupportContract = "/customers/:customerId/support-contracts",
  /**
   * بورد تسک‌ها
   */
  TaskBoards = "/task-boards",
  /**
   * اعضای بورد تسک‌ها
   */
  TaskBoardContributers = "/task-boards/:taskBoardId/contributers",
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
} as const;

export { AdminRoutes, AdminRoutesLabel };
