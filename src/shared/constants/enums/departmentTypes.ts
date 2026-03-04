// TODO: Replace this with actual enum
enum DepartmentTypes {
  /**
   * اورژانس
   */
  Emergency,
  /**
   * تخصصی
   */
  Expertised,
  /**
   * دندانپزشکی
   */
  Dental,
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
  [DepartmentTypes.Expertised]: "تخصصی",
  [DepartmentTypes.Dental]: "دندانپزشکی",
  [DepartmentTypes.Physiotherapy]: "فیزیوتراپی ",
  [DepartmentTypes.Imaging]: "تصویربرداری ",
  [DepartmentTypes.Laboratory]: "آزمایشگاه",
} as const;

type IDepartmentTypesLabel = (typeof DepartmentTypesLabel)[DepartmentTypes];

export { DepartmentTypes, DepartmentTypesLabel, type IDepartmentTypesLabel };
