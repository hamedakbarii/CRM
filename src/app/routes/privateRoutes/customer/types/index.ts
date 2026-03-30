enum CustomerRoutes {
  /**
   * میزکار
   */
  Home = "/",
  /**
   * تیکت
   */
  Tickets = "/tickets",
  /**
   * تسک
   */
  Tasks = "/tasks",
}

const CustomerRoutesLabel = {
  [CustomerRoutes.Home]: "میزکار",
  [CustomerRoutes.Tickets]: "تیکت",
  [CustomerRoutes.Tasks]: "تسک",
} as const;

export { CustomerRoutes, CustomerRoutesLabel };
