enum OrderBy {
  /**
   * جدیدترین
   */
  Newest = 1,
  /**
   * قدیمی‌ترین
   */
  Oldest,
  /**
   * فعال
   */
  Active,
}

const OrderByLabel = {
  [OrderBy.Newest]: "جدید ترین",
  [OrderBy.Oldest]: "نزولی",
  [OrderBy.Active]: "فعال",
} as const;

type IOrderByLabel = (typeof OrderByLabel)[OrderBy];

export { OrderBy, OrderByLabel, type IOrderByLabel };
