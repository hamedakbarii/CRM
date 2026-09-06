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
   * تیکت جدید
   */
  NewTicket = "/tickets/new",
  /**
   * تیکت
   */
  TicketsAnswer = "/tickets/:id",
  /**
   * تسک
   */
  Tasks = "/tasks",
}

const CustomerRoutesLabel = {
  [CustomerRoutes.Home]: "میزکار",
  [CustomerRoutes.Tickets]: "تیکت",
  [CustomerRoutes.NewTicket]: "تیکت جدید",
  [CustomerRoutes.Tasks]: "تسک",
  [CustomerRoutes.TicketsAnswer]: "پاسخ تیکت",
} as const;

export { CustomerRoutes, CustomerRoutesLabel };
