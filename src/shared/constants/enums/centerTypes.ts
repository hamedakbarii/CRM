// TODO: Replace this with actual enum
enum CenterTypes {
  /**
   * مطب
   */
  MedicalOffice,
  /**
   * کلینیک
   */
  Clinic,
  /**
   * درمانگاه
   */
  TreatmentCenter,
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
  [CenterTypes.MedicalOffice]: "مطب",
  [CenterTypes.Clinic]: "کلینیک",
  [CenterTypes.TreatmentCenter]: "درمانگاه",
  [CenterTypes.ImagingCenter]: "مرکز تصویربرداری",
  [CenterTypes.Laboratory]: "آزمایشگاه",
} as const;

type ICenterTypesLabel = (typeof CenterTypesLabel)[CenterTypes];

export { CenterTypes, CenterTypesLabel, type ICenterTypesLabel };
