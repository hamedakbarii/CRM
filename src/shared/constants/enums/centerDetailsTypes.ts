// TODO: Replace this with actual enum
enum CenterDetailsTypes {
  /**
   * عمومی
   */
  Public,
  /**
   * تخصصی
   */
  Expertised,
  /**
   * دندان پزشکی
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

const CenterDetailsTypesLabel = {
  [CenterDetailsTypes.Public]: "عمومی",
  [CenterDetailsTypes.Expertised]: "تخصصی",
  [CenterDetailsTypes.Dental]: "دندانپزشکی",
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
