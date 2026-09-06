import moment, { Moment } from "jalali-moment";
import { toPersianDigit } from "./stringHelper";
import { DayValue } from "@hassanmojab/react-modern-calendar-datepicker";

export const ToShamsiDate = (
  value: string | Date,
  mode: "date" | "time" | "date-time" | "fullDate" = "date",
): string => {
  if (mode === "date") {
    return toPersianDigit(
      new Date(value).toLocaleDateString("fa-IR-u-nu-latn", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }),
    );
  }

  if (mode === "fullDate") {
    return toPersianDigit(
      moment(value).locale("fa").format("dddd , Do MMM YYYY"),
    );
  }

  if (mode === "time") {
    return toPersianDigit(
      new Date(value).toLocaleTimeString("fa-IR-u-nu-latn"),
    );
  }

  return `${toPersianDigit(
    new Date(value).toLocaleTimeString("fa-IR-u-nu-latn", {
      hour: "2-digit",
      minute: "2-digit",
    }),
  )} - ${toPersianDigit(
    new Date(value).toLocaleDateString("fa-IR-u-nu-latn", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }),
  )}`;
};

export const Today = (): string => {
  const today = new Date();
  const dd = String(today.getDate()).padStart(2, "0");
  const mm = String(today.getMonth() + 1).padStart(2, "0");
  const yyyy = today.getUTCFullYear();
  return yyyy + "-" + mm + "-" + dd;
};

export const toPersianDayWeek = (date: Date) =>
  date.toLocaleDateString("fa-IR", {
    weekday: "long",
    day: "2-digit",
    month: "long",
  });

export const IsDatePast = (date: string): boolean =>
  Date.parse(date) - Date.parse(Today()) < 0;

export const IsoStringFormat = (date: string | Date) =>
  new Date(date).toISOString().split("T")[0];

export const toPersianDigits = (str: string | number) => {
  const id = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

  const valueStr = `${str}`;
  const persianStr = valueStr.replace(/[0-9]/g, (w) => id[+w]);

  return persianStr;
};
export const toPersianDigitsNullAccept = (str?: string | number) => {
  const id = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

  const valueStr = `${str}`;
  const persianStr = valueStr?.replace(/[0-9]/g, (w) => id[+w]);

  return persianStr;
};

export const changeNumberInTextFormat = (text?: string) => {
  const persianDigits = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
  const convertedText = text?.replace(
    /\d/g,
    (match) => persianDigits[parseInt(match)],
  );
  return convertedText;
};

export const calculateAge = (birthdate: string | Date) => {
  const now = new Date();
  const birth = new Date(birthdate);
  let age = now.getFullYear() - birth.getFullYear();
  const monthDiff = now.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < birth.getDate())) {
    age--;
  }
  return age;
};

export const monthsSinceBirth = (
  birthdate: string | Date,
  date: string | Date,
) => {
  const birth = new Date(birthdate);
  const event = new Date(date);
  let months = (event.getFullYear() - birth.getFullYear()) * 12;
  months -= birth.getMonth() + 1;
  months += event.getMonth() + 1;
  if (event.getDate() < birth.getDate()) {
    months--;
  }
  return months;
};

export const toPersianDateSalamat = (date: Date | string) => {
  const inDate = new Date(date);
  const persianDate = inDate.toLocaleString("fa-IR-u-nu-latn", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const splitDate = persianDate.split("/");
  const str = splitDate.join("");

  return str;
};

export const toPersianDateWithDigits = (date: Date | string): string => {
  const inputDate = new Date(date);
  const persianDateFormat = inputDate.toLocaleDateString("fa-IR-u-nu-latn", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });

  return toPersianDigits(persianDateFormat);
};

export const twoDigitTime = (time: string | number, lang?: "fa" | "en") => {
  const value = `${time}`.length === 1 ? `0${time}` : `${time}`;
  if (!lang) return toPersianDigits(value);
  return lang === "fa" ? toPersianDigits(value) : value;
};

export const compareTime = (targetTime: string) => {
  // ایجاد یک نمونه از تاریخ و زمان فعلی
  const currentTime = new Date();

  // تبدیل زمان هدف به تاریخ و زمان
  const [targetHour, targetMinute] = targetTime.split(":");
  const targetDate = new Date();
  targetDate.setHours(+targetHour);
  targetDate.setMinutes(+targetMinute);
  console.log({ targetTime, targetDate });

  // مقایسه زمان هدف با زمان فعلی و برگرداندن مقدار منطقی
  return targetDate >= currentTime;
};

export const addDays = (date: Date, days: number) => {
  date.setDate(date.getDate() + days);
  return date;
};

export const firstDayOfmonthToMiladi = () => {
  const toDay = ToShamsiDate(new Date());
  const [year, month] = toDay.split("/");
  return moment
    .from(`${year}/${month}/01`, "fa", "YYYY/MM/DD")
    .locale("en")
    .format("MM/DD/YYYY");
};

export const getDaysBetweenDates = (
  startDate: Date | string,
  endDate: Date | string,
) => {
  const days: string[] = [];
  const currentDate = new Date(startDate);
  const end = new Date(endDate);

  while (currentDate <= end) {
    const curr = new Date(currentDate);
    days.push(curr.toISOString());
    currentDate.setDate(currentDate.getDate() + 1);
  }

  return days;
};

export const toPersianTimes = (time: string, delimeter = false) => {
  const [hour, minute] = time.split(":");

  if (delimeter) {
    if (+hour > 0) {
      if (+minute > 10)
        return `${toPersianDigits(hour)} ساعت و ${toPersianDigits(
          minute,
        )} دقیقه`;

      const normalizedMinute = minute.slice(1);

      return `${toPersianDigits(hour)} ساعت و ${toPersianDigits(
        normalizedMinute,
      )} دقیقه`;
    }

    if (+minute > 10) return `${toPersianDigits(minute)} دقیقه`;

    const normalizedMinute = minute.slice(1);

    return `${toPersianDigits(normalizedMinute)} دقیقه`;
  }

  return `${toPersianDigits(hour)}:${toPersianDigits(minute)}`;
};

export const dateToQueryString = (
  date: Date,
  time?: Moment | boolean,
): string => {
  if (typeof time === "boolean") {
    if (time === true) {
      const strDate = moment(date).format("YYYY-MM-DD");
      const strTime = moment().format("HH:mm:ss");
      return `${strDate}T${strTime}`;
    }
    return moment(date).format("YYYY-MM-DDTHH:mm:ss");
  }

  if (moment.isMoment(time)) {
    const updated = moment(date)
      .hour(time.hour())
      .minute(time.minute())
      .second(time.second());

    return updated.format("YYYY-MM-DDTHH:mm:ss");
  }

  return moment(date).format("YYYY-MM-DD");
};

export const dateObjectToISOString = (date: {
  year: number;
  month: number;
  day: number;
}): string => {
  const m = moment(`${date.year}/${date.month}/${date.day}`, "jYYYY/jM/jD");

  const gregorianDate = m.locale("en").format("YYYY-MM-DD");

  return `${gregorianDate}T12:00:00.000Z`;
};

export const dateObjectToQueryString = (date: {
  year: number;
  month: number;
  day: number;
}): string => {
  const m = moment(`${date.year}/${date.month}/${date.day}`, "jYYYY/jM/jD");

  return m.locale("en").format("YYYY-MM-DD");
};

export function isoToJalali(isoString: string) {
  const m = moment(isoString).locale("fa");

  return {
    year: Number(m.format("YYYY")),
    month: Number(m.format("M")),
    day: Number(m.format("D")),
  };
}

export const convertISOToDayValue = (date: string): DayValue => {
  const m = moment(date, moment.ISO_8601).locale("fa");

  const result = {
    year: parseInt(m.format("jYYYY")),
    month: parseInt(m.format("jM")),
    day: parseInt(m.format("jD")),
  };

  return result;
};
