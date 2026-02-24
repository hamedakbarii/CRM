enum EmployeeRoutes {
  /**
   * صفحه اصلی
   */
  Home = "/",
  /**
   * یادداشت مشتری
   */
  CustomerNotes = "/customer-notes",
}

const EmployeeRoutesLabel = {
  [EmployeeRoutes.Home]: "صفحه اصلی",
  [EmployeeRoutes.CustomerNotes]: "یادداشت مشتری",
} as const;

export { EmployeeRoutes, EmployeeRoutesLabel };
