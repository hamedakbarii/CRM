// TODO: Replace this with actual enum
enum ServerTypes {
  /**
   * ابری
   */
  Cloud,
  /**
   * محلی
   */
  Local,
}

const ServerTypesLabel = {
  [ServerTypes.Cloud]: "ابری",
  [ServerTypes.Local]: "محلی",
} as const;

type IServerTypesLabel = (typeof ServerTypesLabel)[ServerTypes];

export { ServerTypes, ServerTypesLabel, type IServerTypesLabel };
