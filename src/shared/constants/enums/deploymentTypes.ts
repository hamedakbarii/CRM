// TODO: Replace this with actual enum
enum DeploymentTypes {
  /**
   * حضوری
   */
  OnSite,
  /**
   * غیر حضوری
   */
  Remote,
}

const DeploymentTypesLabel = {
  [DeploymentTypes.OnSite]: "حضوری",
  [DeploymentTypes.Remote]: "غیر حضوری",
} as const;

type IDeploymentTypesLabel = (typeof DeploymentTypesLabel)[DeploymentTypes];

export { DeploymentTypes, DeploymentTypesLabel, type IDeploymentTypesLabel };
