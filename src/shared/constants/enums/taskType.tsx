import { ICONS } from "../icons";

enum TaskTypes {
  /**
   * باگ
   */
  Bug,
  /**
   * تسک
   */
  Task,
  /**
   * قابلیت جدید
   */
  Feature,
  /**
   * پیشنهادی
   */
  Suggestion,
  /**
   * سایر
   */
  Others,
}

const TaskTypesLabel = {
  [TaskTypes.Bug]: "باگ",
  [TaskTypes.Task]: "تسک",
  [TaskTypes.Feature]: "قابلیت جدید",
  [TaskTypes.Suggestion]: "پیشنهادی",
  [TaskTypes.Others]: "سایر",
} as const;

const TaskTypesIcons = {
  [TaskTypes.Bug]: <ICONS.Bug className="size-5 text-rose-600" />,
  [TaskTypes.Task]: <ICONS.Task className="size-5 text-amber-600" />,
  [TaskTypes.Suggestion]: (
    <ICONS.Consultation className="size-5 text-yellow-600" />
  ),
  [TaskTypes.Feature]: <ICONS.Feature className="size-5 text-action" />,
  [TaskTypes.Others]: <ICONS.MoreInfo className="size-5 text-primary" />,
} as const;

type ITaskTypesLabel = (typeof TaskTypesLabel)[TaskTypes];

export { TaskTypes, TaskTypesLabel, TaskTypesIcons, type ITaskTypesLabel };
