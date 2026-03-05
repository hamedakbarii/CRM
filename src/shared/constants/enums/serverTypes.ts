// TODO: Replace this with actual enum
enum ServerTypes {
  /**
   * ابری
   */
  Cloud,
  /**
   * محلی
   */
  OnPremises,
}

const ServerTypesLabel = {
  [ServerTypes.Cloud]: "ابری",
  [ServerTypes.OnPremises]: "محلی",
} as const;

type IServerTypesLabel = (typeof ServerTypesLabel)[ServerTypes];

export { ServerTypes, ServerTypesLabel, type IServerTypesLabel };
