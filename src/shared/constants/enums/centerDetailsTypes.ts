// TODO: Replace this with actual enum
enum CenterDetailsTypes {
  /**
   * عمومی
   */
  General,
  /**
   * تخصصی
   */
  Specialty,
  /**
   * دندان پزشکی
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

const CenterDetailsTypesLabel = {
  [CenterDetailsTypes.General]: "عمومی",
  [CenterDetailsTypes.Specialty]: "تخصصی",
  [CenterDetailsTypes.Dentistry]: "دندانپزشکی",
  [CenterDetailsTypes.Physiotherapy]: "فیزیوتراپی ",
  [CenterDetailsTypes.Imaging]: "تصویربرداری ",
  [CenterDetailsTypes.Laboratory]: "آزمایشگاه",
} as const;

type ICenterDetailsTypesLabel =
  (typeof CenterDetailsTypesLabel)[CenterDetailsTypes];

export {
  CenterDetailsTypes,
  CenterDetailsTypesLabel,
  type ICenterDetailsTypesLabel,
};
