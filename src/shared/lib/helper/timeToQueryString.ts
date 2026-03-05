import moment, { Moment } from "moment";

export const timeToQueryString = (
  time: Moment,
  haveSeconds: boolean = true
): string => {
  const now = moment();
  const date = moment({
    year: now.year(),
    month: now.month(),
    date: now.date(),
    hour: time?.hour(),
    minute: time?.minute(),
    second: time?.second(),
  });

  return haveSeconds
    ? date.locale("en").format("HH:mm:ss")
    : date.locale("en").format("HH:mm");
};
