enum EmployeeRoutes {
  /**
   * صفحه اصلی
   */
  Home = "/",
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
  [EmployeeRoutes.CustomerNotes]: "یادداشت مشتری",
  [EmployeeRoutes.CustomerActivities]: "فعالیت مشتری",
} as const;

export { EmployeeRoutes, EmployeeRoutesLabel };
