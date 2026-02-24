enum AdminRoutes {
  /**
   * داشبورد
   */
  Home = "/",
  /**
   * کارمندان
   */
  Employees = "/emloyees",
  /**
   * مشتری
   */
  Customers = "/customers",
}

const AdminRoutesLabel = {
  [AdminRoutes.Home]: "صفحه اصلی",
  [AdminRoutes.Employees]: "کارمندان",
  [AdminRoutes.Customers]: "مشتری",
} as const;

export { AdminRoutes, AdminRoutesLabel };
