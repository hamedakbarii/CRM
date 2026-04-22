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
/**
 * 
 تصادفی
 */
  Random,
  /**
   Id
   * 
   */
  Id,
}

const OrderByLabel = {
  [OrderBy.Newest]: "جدید ترین",
  [OrderBy.Oldest]: "نزولی",
  [OrderBy.Active]: "فعال",
  [OrderBy.Random]:'تصادفی',
  [OrderBy.Id]: "آخرین",
} as const;

type IOrderByLabel = (typeof OrderByLabel)[OrderBy];

export { OrderBy, OrderByLabel, type IOrderByLabel };
