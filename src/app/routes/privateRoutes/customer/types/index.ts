enum CustomerRoutes {
  /**
   * میزکار
   */
  Home = "/",
  /**
   * تیکت
   */
  Tickets = "/tickets",
}

const CustomerRoutesLabel = {
  [CustomerRoutes.Home]: "میزکار",
  [CustomerRoutes.Tickets]: "تیکت",
} as const;

export { CustomerRoutes, CustomerRoutesLabel };
