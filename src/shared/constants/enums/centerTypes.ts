// TODO: Replace this with actual enum
enum CenterTypes {
  /**
   * مطب
   */
  Office,
  /**
   * کلینیک
   */
  Clinic,
  /**
   * شروع تستی
   */
  Polyclinic,
  /**
   * مرکز تصویربرداری
   */
  ImagingCenter,
  /**
   * آزمایشگاه
   */
  Laboratory,
}

const CenterTypesLabel = {
  [CenterTypes.Office]: "مطب",
  [CenterTypes.Clinic]: "کلینیک",
  [CenterTypes.Polyclinic]: "شروع تستی",
  [CenterTypes.ImagingCenter]: "مرکز تصویربرداری",
  [CenterTypes.Laboratory]: "آزمایشگاه",
} as const;

type ICenterTypesLabel = (typeof CenterTypesLabel)[CenterTypes];

export { CenterTypes, CenterTypesLabel, type ICenterTypesLabel };
