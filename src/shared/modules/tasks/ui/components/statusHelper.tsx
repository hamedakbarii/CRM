import {
  TaskStatus,
  TaskStatusLabel,
  TaskStatusColor,
} from "@/shared/constants/enums/taskStatus";

const taskStatusHelperList = Object.entries(TaskStatus)
  .filter(([, v]) => typeof v === "number")
  .map(([, v]) => ({
    label: TaskStatusLabel[v as TaskStatus],
    color: TaskStatusColor[v as TaskStatus],
  }));

export const StatusHelper = () => {
  return (
    <div className="flex items-center w-full gap-5 mr-1">
      {taskStatusHelperList.map((s) => (
        <div key={s.color} className="flex flex-row items-center gap-1.5">
          <span
            className="inline-block size-3 rounded-full"
            style={{
              backgroundColor: s.color,
            }}
          ></span>
          <p className="text-xs">{s.label}</p>
        </div>
      ))}
    </div>
  );
};
