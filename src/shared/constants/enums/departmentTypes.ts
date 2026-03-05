// TODO: Replace this with actual enum
enum DepartmentTypes {
  /**
   * اورژانس
   */
  Emergency,
  /**
   * تخصصی
   */
  Specialty,
  /**
   * دندانپزشکی
   */
  Dentistry,
  /**
   * فیزیوتراپی
   */
  Physiotherapy,
  /**
   * تصویربرداری
   */
  Imaging,
  /**
   * آزمایشگاه
   */
  Laboratory,
}

const DepartmentTypesLabel = {
  [DepartmentTypes.Emergency]: "اورژانس ",
  [DepartmentTypes.Specialty]: "تخصصی",
  [DepartmentTypes.Dentistry]: "دندانپزشکی",
  [DepartmentTypes.Physiotherapy]: "فیزیوتراپی ",
  [DepartmentTypes.Imaging]: "تصویربرداری ",
  [DepartmentTypes.Laboratory]: "آزمایشگاه",
} as const;

type IDepartmentTypesLabel = (typeof DepartmentTypesLabel)[DepartmentTypes];

export { DepartmentTypes, DepartmentTypesLabel, type IDepartmentTypesLabel };
