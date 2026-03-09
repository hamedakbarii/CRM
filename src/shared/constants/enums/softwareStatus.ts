enum SoftwareStatus {
  /**
   *  راه اندازی سرور
   */
  StartupServer,
  /**
   *  ایجاد لایسنس
   */
  LicenseCreated,
  /**
   *  ایجاد کلینیک در نرم افزار
   */
  ClinicCreated,
  /**
   * مرحله استقرار و آنبوردینگ
   */
  DeploymentAndOnboarding,
  /**
   * آموزش داده شده
   */
  TrainingCompleted,
  /**
   * شروع تستی
   */
  TestingStarted,
  /**
   * در حال بهره برداری
   */
  InProduction,
  /**
   * غیرفعال
   */
  Inactive,
  /**
   * نیاز به پیگیری مدیریت
   */
  ManagementFollowUp,
}

const SoftwareStatusLabel = {
  [SoftwareStatus.StartupServer]: "راه اندازی سرور",
  [SoftwareStatus.LicenseCreated]: "ایجاد لایسنس",
  [SoftwareStatus.ClinicCreated]: "ایجاد کلینیک در نرم افزار",
  [SoftwareStatus.DeploymentAndOnboarding]: "مرحله استقرار و آنبوردینگ",
  [SoftwareStatus.TrainingCompleted]: "آموزش داده شده",
  [SoftwareStatus.TestingStarted]: "شروع تستی",
  [SoftwareStatus.InProduction]: "در حال بهره برداری",
  [SoftwareStatus.Inactive]: "غیرفعال",
  [SoftwareStatus.ManagementFollowUp]: "نیاز به پیگیری مدیریت",
} as const;

type ISoftwareStatusLabel = (typeof SoftwareStatusLabel)[SoftwareStatus];

export { SoftwareStatus, SoftwareStatusLabel, type ISoftwareStatusLabel };
