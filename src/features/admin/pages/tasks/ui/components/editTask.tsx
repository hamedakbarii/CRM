// TODO: Remove the component
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import moment from "jalali-moment";
import { useParams } from "react-router-dom";

import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { editTask } from "../../services";
import { convertISOToDayValue } from "@/shared/lib/helper/dateTimeHelper";

import toast from "@/shared/ui/toast";
import { DialogUI } from "@/shared/ui/dialogUI";
import { FormField } from "@/shared/ui/formField";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { TextAreaUI } from "@/shared/ui/textAreaUI";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { DatePickerUI } from "@/shared/ui/datePickerUI";
import { AutocompleteCustom } from "@/shared/ui/autoCompleteUI";

import { useTasksCtx } from "../context/hooks";

import { AddTaskSchema, MAX_CONTENT_LENGTH } from "../../schema";
import { Priority, PriorityLabel } from "@/shared/constants/enums/priority";
import {
  TaskStatus,
  TaskStatusLabel,
} from "@/shared/constants/enums/taskStatus";

interface EditTaskProps {
  onClose: () => void;
}

const priorityOptions = Object.entries(Priority)
  .filter(([, v]) => typeof v === "number")
  .map(([, v]) => ({
    label: PriorityLabel[v as Priority],
    value: v as Priority,
  }));
const taskStatusOptions = Object.entries(TaskStatus)
  .filter(([, v]) => typeof v === "number")
  .map(([, v]) => ({
    label: TaskStatusLabel[v as TaskStatus],
    value: v as TaskStatus,
  }));
type IForm = z.infer<typeof AddTaskSchema>;

export const EditTask = ({ onClose }: EditTaskProps) => {
  const { taskBoardId } = useParams<{ taskBoardId: string }>();
  const {
    states: { task },
    handlers: { getTasksList },
  } = useTasksCtx();
  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
  } = useForm<IForm>({
    defaultValues: {
      title: task?.title ?? "",
      taskStatus: task?.taskStatus ?? TaskStatus.Todo,
      priority: task?.priority ?? Priority.Low,
      dueDate: task ? convertISOToDayValue(task.dueDate) : null,
      description: task?.description ?? "",
    },
    resolver: zodResolver(AddTaskSchema),
  });

  const handleClose = () => {
    reset();
    onClose();
  };

  const { isPending, onSubmit } = useAbortableCall(
    async (values: IForm, { signal }) => {
      if (!task) return null;

      const date = values.dueDate;
      if (!date) return;
      const dueDate = moment(
        `${date.year}/${date.month}/${date.day}`,
        "jYYYY/jMM/jDD"
      ).toISOString();
      const { message } = await editTask(
        {
          id: task.id,
          title: values.title,
          priority: values.priority,
          taskBoardId: Number(taskBoardId),
          taskStatus: values.taskStatus,
          dueDate,
          description: values.description ?? undefined,
        },
        {
          signal,
        }
      );

      return message;
    },
    (message) => {
      if (message) toast.success(message);

      getTasksList({});
      handleClose();
    },
    (error) => console.error("ERROR_IN_EDITING_TASK_FORM", error)
  );

  return (
    <DialogUI
      open
      title={`ویرایش تسک ${task?.title}`}
      onClose={handleClose}
      contentClassName="!pb-12 !pt-4"
    >
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="grid grid-cols-1 sm:grid-cols-2 gap-3"
      >
        <div className="!space-y-1">
          <FormField
            control={control}
            name="title"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI {...field} disabled={isPending} label="عنوان" />
            )}
          />
        </div>
        <div className="!space-y-1">
          <FormField
            control={control}
            name="dueDate"
            errors={errors}
            renderField={(field) => (
              <DatePickerUI
                {...field}
                fullWidth
                disabled={isPending}
                mode="single"
                label="تاریخ انجام"
              />
            )}
          />
        </div>
        <div className="!space-y-1">
          <FormField
            control={control}
            name="priority"
            errors={errors}
            renderField={(field) => (
              <AutocompleteCustom
                {...field}
                disabled={isPending}
                label="اولویت"
                selectOption={priorityOptions}
                value={
                  priorityOptions.find((o) => o.value === field.value) || null
                }
                onChange={(o) => field.onChange(o ? o.value : null)}
              />
            )}
          />
        </div>
        <div className="!space-y-1">
          <FormField
            control={control}
            name="taskStatus"
            errors={errors}
            renderField={(field) => (
              <AutocompleteCustom
                {...field}
                disabled={isPending}
                label="وضعیت"
                selectOption={taskStatusOptions}
                value={
                  taskStatusOptions.find((o) => o.value === field.value) || null
                }
                onChange={(o) => field.onChange(o ? o.value : null)}
              />
            )}
          />
        </div>

        <div className="!space-y-1 sm:col-span-2">
          <FormField
            control={control}
            name="description"
            errors={errors}
            renderField={(field) => (
              <TextAreaUI
                {...field}
                disabled={isPending}
                fullWidth
                label="توضیحات"
                multiline
                minRows={10}
                maxContextLength={MAX_CONTENT_LENGTH}
              />
            )}
          />
        </div>

        <div className="absolute right-1/2 translate-x-1/2 bottom-0 flex items-center justify-center gap-2">
          <SubmitButtons
            loading={isPending}
            disabled={isPending}
            cancelLabel="لغو"
            onCancel={handleClose}
          />
        </div>
      </form>
    </DialogUI>
  );
};
