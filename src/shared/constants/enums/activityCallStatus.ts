enum ActivityCallStatus {
  /**
   * انجام شده
   */
  Completed,
  /**
   * انجام نشده
   */
  NotCompleted,
}

const ActivityCallStatusLabel = {
  [ActivityCallStatus.Completed]: "انجام شده",
  [ActivityCallStatus.NotCompleted]: "انجام نشده",
};

type IActivityCallStatusLabel =
  (typeof ActivityCallStatusLabel)[ActivityCallStatus];

export {
  ActivityCallStatus,
  ActivityCallStatusLabel,
  type IActivityCallStatusLabel,
};
