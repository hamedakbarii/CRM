// TODO: Replace this with actual enum
enum PurchaseStatus {
  /**
   * پرداخت نشده
   */
  UnPaid,
  /**
   * درحال پرداخت
   */
  Pending,
  /**
   * پرداخت شده
   */
  Paid,
}

const PurchaseStatusLabel = {
  [PurchaseStatus.UnPaid]: "پرداخت نشده",
  [PurchaseStatus.Pending]: "درحال پرداخت",
  [PurchaseStatus.Paid]: "پرداخت شده",
} as const;

type IPurchaseStatusLabel = (typeof PurchaseStatusLabel)[PurchaseStatus];

export { PurchaseStatus, PurchaseStatusLabel, type IPurchaseStatusLabel };
