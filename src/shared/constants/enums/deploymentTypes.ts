// TODO: Replace this with actual enum
enum DeploymentTypes {
  /**
   * حضوری
   */
  InPerson,
  /**
   * غیر حضوری
   */
  OnCall,
}

const DeploymentTypesLabel = {
  [DeploymentTypes.InPerson]: "حضوری",
  [DeploymentTypes.OnCall]: "غیر حضوری",
} as const;

type IDeploymentTypesLabel = (typeof DeploymentTypesLabel)[DeploymentTypes];

export { DeploymentTypes, DeploymentTypesLabel, type IDeploymentTypesLabel };
