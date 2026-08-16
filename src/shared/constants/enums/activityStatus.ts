enum ActivityStatus {
  /**
   * انجام نشده
   */
  Open,
  /**
   * انجام شده
   */
  Close,
}

const ActivityStatusLabel = {
  [ActivityStatus.Open]: "انجام نشده",
  [ActivityStatus.Close]: "انجام شده",
};

type IActivityStatusLabel = (typeof ActivityStatusLabel)[ActivityStatus];

export { ActivityStatus, ActivityStatusLabel, type IActivityStatusLabel };
