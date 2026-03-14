enum EmployeeRoutes {
  /**
   * صفحه اصلی
   */
  Home = "/",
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
   * تسک‌
   */
  Tasks = "/tasks",
  /**
   * ایحاد تسک‌
   */
  NewTask = "/tasks/new",
  /**
   * ویرایش تسک‌
   */
  EditTask = "/tasks/:taskId",
  /**
   * یادداشت مشتری
   */
  CustomerNotes = "/customer-notes",
  /**
   * فعالیت مشتری
   */
  CustomerActivities = "/customer-activities",
}

const EmployeeRoutesLabel = {
  [EmployeeRoutes.Home]: "صفحه اصلی",
  [EmployeeRoutes.Customers]: "مشتری",
  [EmployeeRoutes.CustomerDetails]: "جزئیات مشتری",
  [EmployeeRoutes.NewCustomer]: "ایجاد مشتری",
  [EmployeeRoutes.EditCustomer]: "ویرایش مشتری",
  [EmployeeRoutes.Tasks]: "تسک‌",
  [EmployeeRoutes.NewTask]: "ایحاد تسک‌",
  [EmployeeRoutes.EditTask]: "ویرایش تسک‌",
  [EmployeeRoutes.CustomerNotes]: "یادداشت مشتری",
  [EmployeeRoutes.CustomerActivities]: "فعالیت مشتری",
} as const;

type IEmployeeRoutesLabel = (typeof EmployeeRoutesLabel)[EmployeeRoutes];

export { EmployeeRoutes, EmployeeRoutesLabel, type IEmployeeRoutesLabel };
