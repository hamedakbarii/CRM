// TODO: Replace this with actual enum
enum SoftwareStatus {
  /**
   * مرحله استقرار
   */
  DeploymentPhase,
  /**
   * آموزش داده شده
   */
  TrainingCompleted,
  /**
   * شروع تستی
   */
  TestingStarted,
  /**
   * نیاز به پیگیری مدیریت
   */
  ManagementFollowUp,
  /**
   * در حال بهره برداری
   */
  InProduction,
  /**
   * غیرفعال
   */
  Inactive,
}

const SoftwareStatusLabel = {
  [SoftwareStatus.DeploymentPhase]: "مرحله استقرار",
  [SoftwareStatus.TrainingCompleted]: "آموزش داده شده",
  [SoftwareStatus.TestingStarted]: "شروع تستی",
  [SoftwareStatus.ManagementFollowUp]: "نیاز به پیگیری مدیریت",
  [SoftwareStatus.InProduction]: "در حال بهره برداری",
  [SoftwareStatus.Inactive]: "غیرفعال",
} as const;

type ISoftwareStatusLabel = (typeof SoftwareStatusLabel)[SoftwareStatus];

export { SoftwareStatus, SoftwareStatusLabel, type ISoftwareStatusLabel };
