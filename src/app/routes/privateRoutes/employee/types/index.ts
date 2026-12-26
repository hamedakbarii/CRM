enum EmployeeRoutes {
  /**
   * میزکار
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
   * ویرایش مشتری
   */
  EditProduct = "/customers/details/:customerId/product/:productId",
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
   * یادداشت مشتری
   */
  CustomerNotes = "/customer-notes",
  /**
   * مدیریت یادداشت
   */
  NoteManagement = "/notes",
  /**
   *لیست فعالیت ها
   */
  CustomerActivities = "/customer-activities",
  /**
   * تیکت
   */
  Tickets = "/tickets",
  /**
   * پاسخ تیکت
   */
  TicketsAnswer = "/tickets/:ticketId",
  /**
   * پاسخ تیکت
   */
  NewTicket = "/tickets/new",
  /**
   * سرنخ
   */
  SalesProspect = "/SalesProspect",
  /**
   * سرنخ جدید
   */
  NewSalesProspect = "/SalesProspect/New",
  /**
   * سرنخ جزییات
   */
  SalesProspectDetails = "/SalesProspect/details/:salesProspectId",
  /**
   * محصولات و خدمات
   */
  ProductsAndServices = "/productsandservices",
  /**
   * جزئیات محصولات و خدمات
   */
  ProductsAndServicesDetails = "/productsandservices/details/:ProductsAndServicesId",
  /**
   * دسته بندی محصولات و خدمات
   */
  ProductsAndServicesCategories = "/productsandservices/categories",
  /**
   * فرصت
   */
  SalesOpportunity = "/salesOpportunity",
  /**
   * ایجاد فرصت
   */
  NewSalesOpportunity = "/salesOpportunity/New",
  /**
   * جزئیات فرصت
   */
  SalesOpportunityDetails = "/salesOpportunity/Details/:id",
  /**
   * حساب
   */
  Accounts = "/accounts",
  /**
   * لیست اعلان ها و یادآوری ها
   */
  NotificationsAndRemindersListPage = "/NotificationsAndRemindersListPage",
  /**
   * فاکتورها
   */
  Factors = "/factors",
  /**
   * گزارشات
   */
  Reports = "/reports",
  /**
   * ثبت گزارش روزانه
   */
  NewReport = "/reports/new",
  /**
   * جزئیات گزارش روزانه
   */
  ReportDetails = "/reports/:reportId",
}

const EmployeeRoutesLabel = {
  [EmployeeRoutes.Home]: "میزکار",
  [EmployeeRoutes.Customers]: "مشتری",
  [EmployeeRoutes.CustomerDetails]: "جزئیات مشتری",
  [EmployeeRoutes.NewCustomer]: "ایجاد مشتری",
  [EmployeeRoutes.EditCustomer]: "ویرایش مشتری",
  [EmployeeRoutes.EditProduct]: "ویرایش محصول",
  [EmployeeRoutes.Tasks]: "تسک‌",
  [EmployeeRoutes.NewTask]: "ایجاد تسک‌",
  [EmployeeRoutes.EditTask]: "ویرایش تسک‌",
  [EmployeeRoutes.CustomerNotes]: "یادداشت مشتری",
  [EmployeeRoutes.NoteManagement]: "مدیریت یادداشت",
  [EmployeeRoutes.CustomerActivities]: "لیست فعالیت ها",
  [EmployeeRoutes.Tickets]: "تیکت ها",
  [EmployeeRoutes.TicketsAnswer]: "پاسخ تیکت ها",
  [EmployeeRoutes.NewTicket]: "تیکت جدید",
  [EmployeeRoutes.SalesProspect]: "سرنخ",
  [EmployeeRoutes.NewSalesProspect]: "ایجاد سرنخ",
  [EmployeeRoutes.SalesProspectDetails]: "جزئیات سرنخ",
  [EmployeeRoutes.ProductsAndServices]: "محصولات و خدمات",
  [EmployeeRoutes.ProductsAndServicesDetails]: "جزئیات محصولات و خدمات",
  [EmployeeRoutes.ProductsAndServicesCategories]: "دسته بندی محصولات و خدمات",
  [EmployeeRoutes.SalesOpportunity]: "فرصت فروش",
  [EmployeeRoutes.NewSalesOpportunity]: "ایجاد فرصت",
  [EmployeeRoutes.SalesOpportunityDetails]: "جزئیات فرصت",
  [EmployeeRoutes.Accounts]: "حساب",
  [EmployeeRoutes.NotificationsAndRemindersListPage]:
    "لیست اعلان ها و یادآوری ها",
  [EmployeeRoutes.Factors]: "فاکتورها",
  [EmployeeRoutes.Reports]: "گزارشات",
  [EmployeeRoutes.NewReport]: "ثبت گزارش روزانه",
  [EmployeeRoutes.ReportDetails]: "جزئیات گزارش",
} as const;

type IEmployeeRoutesLabel = (typeof EmployeeRoutesLabel)[EmployeeRoutes];

export { EmployeeRoutes, EmployeeRoutesLabel, type IEmployeeRoutesLabel };
