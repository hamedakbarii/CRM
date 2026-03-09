enum ActivityCallStatus {
  /**
   * انجام شده
   */
  Open,
  /**
   * انجام نشده
   */
  Close,
}

const ActivityCallStatusLabel = {
  [ActivityCallStatus.Open]: "انجام شده",
  [ActivityCallStatus.Close]: "انجام نشده",
};

type IActivityCallStatusLabel =
  (typeof ActivityCallStatusLabel)[ActivityCallStatus];

export {
  ActivityCallStatus,
  ActivityCallStatusLabel,
  type IActivityCallStatusLabel,
};
