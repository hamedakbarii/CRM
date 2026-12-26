enum AdminRoutes {
  /**
   * میزکار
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
  CustomerDetails = "/customers/details/:customerId",
  /**
   * ایجاد مشتری
   */
  NewCustomer = "/customers/new",
  /**
   * ویرایش مشتری
   */
  EditCustomer = "/customers/:customerId",
  /**
   * ویرایش محصول
   */
  EditProduct = "/customers/details/:customerId/product/:productId",
  /**
   * قرارداد ها
   */
  Contracts = "/contracts",
  /**
   * محصولات
   */
  Products = "/products",
  /**
   * بورد تسک‌
   */
  TaskBoards = "/task-boards",
  /**
   * اعضای بورد تسک‌
   */
  TaskBoardContributers = "/task-boards/:taskBoardId/contributers",
  /**
   * تسک‌
   */
  Tasks = "/tasks",
  /**
   * ایجاد تسک‌
   */
  NewTask = "/tasks/new",
  /**
   * ویرایش تسک‌
   */
  EditTask = "/tasks/:taskId",
  /**
   * برچسب تسک
   */
  TaskLabels = "/task-labels",
  /**
   * گروه
   */
  Groups = "/groups",
  /**
   * لیست فعالیت ها
   */
  CustomerActivities = "/customer-activities",
  /**
   * قرارداد پشتیبانی
   */
  SupportAndContracts = "/support-and-contracts",
  /**
   * محصول و خدمت
   */
  ProductsAndServices = "/products-and-services",
  /**
   * جزئیات محصول و خدمت
   */
  ProductsAndServicesDetails = "/products-and-services/details/:ProductsAndServicesId",
  /**
   * دسته‌بندی محصولات و خدمت‌ها
   */
  ProductAndServiceCategories = "/product-and-service-categories",
  /**
   * سایر تنظیمات
   */
  OtherSettings = "/otherSettings",
  /**
   *
   */
  Inventories = "/inventories",
  /**
   *
   * تنظیمات تلفن سنترال
   */
  Voip = "/voip",
  /**
   * تنظیمات VoIP
   */
  VoipSettings = "/voip-settings",
  /**
   * تنظیمات اتصال تلفن (SIP)
   */
  VoipConnectionSettings = "/voip-connection-settings",
  /**
   * تنظیمات Role Builder
   */
  RoleBuilder = "/role-builder",
  /**
   * تنظیمات سطح دسترسی
   */
  AccessSettings = "/access-settings",
  /**
   * گزارشات
   */
  Reports = "/reports",
  /**
   * جزئیات گزارش روزانه
   */
  ReportDetails = "/reports/:reportId",
}

const AdminRoutesLabel = {
  [AdminRoutes.Home]: "میزکار",
  [AdminRoutes.Users]: "کاربران",
  [AdminRoutes.Employees]: "کارمندان",
  [AdminRoutes.Customers]: "مشتری",
  [AdminRoutes.CustomerDetails]: "جزئیات مشتری",
  [AdminRoutes.NewCustomer]: "ایجاد مشتری",
  [AdminRoutes.EditCustomer]: "ویرایش مشتری",
  [AdminRoutes.EditProduct]: "ویرایش محصول",
  [AdminRoutes.Contracts]: "قرارداد ها",
  [AdminRoutes.Products]: "محصولات و خدمات",
  [AdminRoutes.TaskBoards]: "تسک‌ بورد",
  [AdminRoutes.TaskBoardContributers]: "اعضای بورد تسک‌",
  [AdminRoutes.Tasks]: "تسک‌",
  [AdminRoutes.NewTask]: "ایجاد تسک‌",
  [AdminRoutes.EditTask]: "ویرایش تسک‌",
  [AdminRoutes.TaskLabels]: "برچسب تسک",
  [AdminRoutes.Groups]: "گروه",
  [AdminRoutes.CustomerActivities]: "لیست فعالیت ها",
  [AdminRoutes.SupportAndContracts]: "قرارداد پشتیبانی",
  [AdminRoutes.ProductsAndServices]: "محصول و خدمت",
  [AdminRoutes.ProductsAndServicesDetails]: "جزئیات محصول و خدمت",
  [AdminRoutes.ProductAndServiceCategories]: "دسته‌بندی محصول و خدمت‌",
  [AdminRoutes.OtherSettings]: "سایر تنظیمات",
  [AdminRoutes.Inventories]: "موجودی کالاها",
  [AdminRoutes.Voip]: "تلفن سنترال",
  [AdminRoutes.VoipSettings]: "تنظیمات Voip",
  [AdminRoutes.VoipConnectionSettings]: "تنظیمات اتصال تلفن",
  [AdminRoutes.RoleBuilder]: "تنظیمات سرنخ هوشمند",
  [AdminRoutes.AccessSettings]: "تنظیمات سطح دسترسی",
  [AdminRoutes.Reports]: "گزارشات",
  [AdminRoutes.ReportDetails]: "جزئیات گزارش",
} as const;

type IAdminRoutesLabel = (typeof AdminRoutesLabel)[AdminRoutes];

export { AdminRoutes, AdminRoutesLabel, type IAdminRoutesLabel };
