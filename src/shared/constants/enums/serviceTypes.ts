// TODO: Replace this with actual enum
enum ServiceTypes {
  /**
   * اشتراکی
   */
  Shared,
  /**
   * اختصاصی
   */
  Dedicated,
}

const ServiceTypesLabel = {
  [ServiceTypes.Shared]: "اشتراکی",
  [ServiceTypes.Dedicated]: "اختصاصی",
} as const;

type IServiceTypesLabel = (typeof ServiceTypesLabel)[ServiceTypes];

export { ServiceTypes, ServiceTypesLabel, type IServiceTypesLabel };
