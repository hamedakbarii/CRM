enum Status {
  /**
   * غیرفعال
   */
  DeActive,
  /**
   * فعال
   */
  Active,
}

const StatusLabel = {
  [Status.DeActive]: "غیرفعال",
  [Status.Active]: "فعال",
};

type IStatusLabel = (typeof StatusLabel)[Status];

export { Status, StatusLabel, type IStatusLabel };
