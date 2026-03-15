enum OrderTypes {
  /**
   * صعودی
   */
  Ascending = 1,
  /**
   * نزولی
   */
  Descending = 2,
}

const OrderTypesLabel = {
  [OrderTypes.Ascending]: "صعودی",
  [OrderTypes.Descending]: "نزولی",
} as const;

type IOrderTypesLabel = (typeof OrderTypesLabel)[OrderTypes];

export { OrderTypes, OrderTypesLabel, type IOrderTypesLabel };
