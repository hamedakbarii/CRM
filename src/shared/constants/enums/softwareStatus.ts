// TODO: Replace this with actual enum
enum SoftwareStatus {
  /**
   * مرحله استقرار
   */
  Deployment,
  /**
   * آموزش داده شده
   */
  Teached,
  /**
   * شروع تستی
   */
  TestInProgress,
  /**
   * در حال بهره برداری
   */
  InUsed,
  /**
   * غیرفعال
   */
  Offline,
  /**
   * نیاز به پیگیری مدیریت
   */
  ManagerFollowUp,
}

const SoftwareStatusLabel = {
  [SoftwareStatus.Deployment]: "مرحله استقرار",
  [SoftwareStatus.Teached]: "آموزش داده شده",
  [SoftwareStatus.TestInProgress]: "شروع تستی",
  [SoftwareStatus.InUsed]: "در حال بهره برداری",
  [SoftwareStatus.Offline]: "غیرفعال",
  [SoftwareStatus.ManagerFollowUp]: "نیاز به پیگیری مدیریت",
} as const;

type ISoftwareStatusLabel = (typeof SoftwareStatusLabel)[SoftwareStatus];

export { SoftwareStatus, SoftwareStatusLabel, type ISoftwareStatusLabel };
