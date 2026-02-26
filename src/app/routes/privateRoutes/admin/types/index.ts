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
  SupportContract = "/customers/support-contracts/:customerId",
}

const AdminRoutesLabel = {
  [AdminRoutes.Home]: "صفحه اصلی",
  [AdminRoutes.Employees]: "کارمندان",
  [AdminRoutes.Customers]: "مشتری",
  [AdminRoutes.Contracts]: "قرارداد ها",
  [AdminRoutes.Products]: "محصولات",
} as const;

export { AdminRoutes, AdminRoutesLabel };
