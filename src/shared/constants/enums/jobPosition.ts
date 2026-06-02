/**
 * Represents available job positions within the system.
 *
 * Each value corresponds to a numeric identifier.
 */
enum JobPosition {
  /** Unspecified position (نامشخص) */
  None,

  /** Sales department (فروش) */
  Sales,

  /** Support department (پشتیبانی) */
  Support,

  /** Software Developer (برنامه‌نویس) */
  Developer,

  /** Managerial position (مدیر) */
  Manager,

  /** Accounting position (حسابدار) */
  Accountant,

  /** Nurse (پرستار) */
  Nurse,

  /** (منشی) */
  Secretary,

  /** (راهبر سیستم) */
  SystemGuide,

  /** (سایر) */
  Others,

  /** (پزشک) */
  Doctor,

  /** (انباردار) */
  WarehouseKeeper,

  /** (مسئول بیمه) */
  InsuranceManager,
}

const JobPositionLabels = {
  [JobPosition.None]: "نامشخص",
  [JobPosition.Sales]: "فروش",
  [JobPosition.Support]: "پشتیبانی",
  [JobPosition.Developer]: "برنامه‌نویس",
  [JobPosition.Manager]: "مدیر",
  [JobPosition.Accountant]: "حسابدار",
  [JobPosition.Nurse]: "پرستار",
  [JobPosition.Secretary]: "منشی",
  [JobPosition.SystemGuide]: "راهبر سیستم",
  [JobPosition.Others]: "سایر",
  [JobPosition.Doctor]: "پزشک",
  [JobPosition.WarehouseKeeper]: "انباردار",
  [JobPosition.InsuranceManager]: "مسئول بیمه",
} as const;

type IJobPositionLabels = (typeof JobPositionLabels)[JobPosition];

export { JobPosition, JobPositionLabels, type IJobPositionLabels };
