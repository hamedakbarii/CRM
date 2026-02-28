enum CustomerRoutes {
  /**
   * داشبورد
   */
  Home = "/",
  /**
   * تیکت
   */
  Tickets = "/tickets",
}

const CustomerRoutesLabel = {
  [CustomerRoutes.Home]: "صفحه اصلی",
  [CustomerRoutes.Tickets]: "تیکت",
} as const;

export { CustomerRoutes, CustomerRoutesLabel };
