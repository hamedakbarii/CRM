// TODO: Replace this with actual enum
enum ServiceTypes {
  /**
   * اشتراکی
   */
  Public,
  /**
   * اختصاصی
   */
  Private,
}

const ServiceTypesLabel = {
  [ServiceTypes.Public]: "اشتراکی",
  [ServiceTypes.Private]: "اختصاصی",
} as const;

type IServiceTypesLabel = (typeof ServiceTypesLabel)[ServiceTypes];

export { ServiceTypes, ServiceTypesLabel, type IServiceTypesLabel };
