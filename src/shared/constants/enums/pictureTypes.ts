// TODO: Replace this with actual enum
enum PictureTypes {
  /**
   * نامشخص
   */
  None,
  /**
   * فضای جلو
   */
  Front,
  /**
   * فضای داخلی
   */
  Inside,
  /**
   * فضای بیرونی
   */
  Outside,
}

const PictureTypesLabel = {
  [PictureTypes.None]: "نامشخص",
  [PictureTypes.Front]: "فضای جلو",
  [PictureTypes.Inside]: "فضای داخلی",
  [PictureTypes.Outside]: "فضای بیرونی",
} as const;

type IPictureTypesLabel = (typeof PictureTypesLabel)[PictureTypes];

export { PictureTypes, PictureTypesLabel, type IPictureTypesLabel };
