enum ActivityStatus {
  /**
   * انجام شده
   */
  Open,
  /**
   * انجام نشده
   */
  Close,
}

const ActivityStatusLabel = {
  [ActivityStatus.Open]: "انجام شده",
  [ActivityStatus.Close]: "انجام نشده",
};

type IActivityStatusLabel =
  (typeof ActivityStatusLabel)[ActivityStatus];

export {
  ActivityStatus,
  ActivityStatusLabel,
  type IActivityStatusLabel,
};
