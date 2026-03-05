import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useState } from "react";
import toast from "react-hot-toast";
import moment from "jalali-moment";
import { MenuItem, Select } from "@mui/material";
import { useLocation, useNavigate } from "react-router-dom";

import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { editTask } from "../../../../services";
import {
  getCustomersSelectList,
  getTaskBoardSelectList,
  getTaskLabelSelectList,
} from "@/shared/services";
import { utils } from "@hassanmojab/react-modern-calendar-datepicker";
import { convertISOToDayValue } from "@/shared/lib/helper/dateTimeHelper";

import { AutocompleteMultipleUI } from "@/shared/ui/autocompleteMultipleUI";
import { FormField } from "@/shared/ui/formField";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { AutocompleteUI } from "@/shared/ui/autoCompleteUI";
import { DatePickerUI } from "@/shared/ui/datePickerUI";
import { TextAreaUI } from "@/shared/ui/textAreaUI";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { useAdminLayoutCtx } from "@/features/admin/layout/context/hooks";

import { AddTaskSchema, MAX_CONTENT_LENGTH } from "../../../../schema";
import {
  TaskStatus,
  TaskStatusLabel,
  TaskStatusColor,
} from "@/shared/constants/enums/taskStatus";
import { Priority, PriorityLabel } from "@/shared/constants/enums/priority";
import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";
import { ILoadMoreParams } from "@/shared/constants/types";
import { IGetTaskResponse } from "../../../../services/models/getTask";

interface EditTaskProps {
  task: IGetTaskResponse | null;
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
    color: TaskStatusColor[v as TaskStatus],
  }));
const today = utils("fa").getToday();
type IForm = z.infer<typeof AddTaskSchema>;

const EditTaskForm = ({ task }: EditTaskProps) => {
  const {
    handlers: { onCloseTab },
  } = useAdminLayoutCtx();
  const location = useLocation();
  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
    clearErrors,
  } = useForm<IForm>({
    defaultValues: {
      title: task?.title ?? "",
      taskStatus: task?.taskStatus ?? TaskStatus.Todo,
      priority: task?.priority ?? Priority.Unspecified,
      dueDate: task ? convertISOToDayValue(task.dueDate) : null,
      taskBoard: task
        ? { label: task.taskBoardName, value: task.taskBoardId }
        : { label: "", value: 0 },
      customers: task
        ? task.customers.map((c) => ({
            label: c.name,
            value: c.id,
          }))
        : [],
      taskLabels: task
        ? task.lables.map((c) => ({
            label: c.name,
            value: c.id,
          }))
        : [],
      description: task?.description ?? "",
    },
    resolver: zodResolver(AddTaskSchema),
  });
  const navigate = useNavigate();

  const [taskBoardOptions, setTaskBoardOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);
  const [taskLabelOptions, setTaskLabelOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);
  const [customerOptions, setCustomerOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);

  const loadTaskBoardOptions = async (
    params: ILoadMoreParams,
    signal?: AbortSignal
  ) => {
    const { data } = await getTaskBoardSelectList(
      {
        Q: params.searchedValue,
        PageNumber: params.PageNumber,
        PageSize: params.PageSize,
      },
      { signal }
    );
    if (!data) return;

    const newOptions = data.list.map((u) => ({
      label: u.name,
      value: u.id,
    }));

    setTaskBoardOptions((prev) =>
      params.PageNumber === 1 ? [...newOptions] : [...prev, ...newOptions]
    );

    return data;
  };

  const loadTaskLabelOptions = async (
    params: ILoadMoreParams,
    signal?: AbortSignal
  ) => {
    const { data } = await getTaskLabelSelectList(
      {
        Q: params.searchedValue,
        PageNumber: params.PageNumber,
        PageSize: params.PageSize,
      },
      { signal }
    );
    if (!data) return;

    const newOptions = data.list.map((u) => ({
      label: u.name,
      value: u.id,
    }));

    setTaskLabelOptions((prev) =>
      params.PageNumber === 1 ? [...newOptions] : [...prev, ...newOptions]
    );

    return data;
  };

  const loadCustomerOptions = async (
    params: ILoadMoreParams,
    signal?: AbortSignal
  ) => {
    const { data } = await getCustomersSelectList(
      {
        Q: params.searchedValue,
        PageNumber: params.PageNumber,
        PageSize: params.PageSize,
      },
      { signal }
    );
    if (!data) return;

    const newOptions = data.list.map((u) => ({
      label: u.name,
      value: u.id,
    }));

    setCustomerOptions((prev) =>
      params.PageNumber === 1 ? [...newOptions] : [...prev, ...newOptions]
    );

    return data;
  };

  const { isPending, onSubmit } = useAbortableCall(
    async (values: IForm, { signal }) => {
      if (!task) return null;

      const date = values.dueDate;
      if (!date) return null;

      const dueDate = moment(
        `${date.year}/${date.month}/${date.day}`,
        "jYYYY/jMM/jDD"
      ).toISOString();

      const { message } = await editTask(
        {
          id: task.id,
          title: values.title,
          taskBoardId: values.taskBoard.value,
          taskStatus: values.taskStatus,
          priority: values.priority,
          dueDate,
          taskLabelId: values.taskLabels.map((l) => l.value),
          customerIds: values.customers.map((c) => c.value),
          description: values.description ?? undefined,
        },
        { signal }
      );

      return message;
    },
    (message) => {
      if (message) toast.success(message);

      const path = location.pathname;
      onCloseTab(path);
      reset();
      clearErrors();
    }
  );

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="h-full space-y-3">
      <div className="!space-y-1 w-full">
        <FormField
          control={control}
          name="title"
          errors={errors}
          renderField={(field) => (
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-semibold shrink-0">عنوان:</span>
              <TextFieldUI
                {...field}
                disabled={isPending}
                placeholder="Task1"
              />
            </div>
          )}
        />
      </div>
      <div className="flex flex-1 flex-col lg:flex-row gap-5">
        <div className="!space-y-1 w-full xl:max-w-2xs">
          <FormField
            control={control}
            name="taskStatus"
            errors={errors}
            renderField={(field) => (
              // TODO: Refactor with SelectUI component
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-semibold">وضعیت:</span>
                <Select {...field} disabled={isPending} fullWidth size="small">
                  {taskStatusOptions.map((o) => (
                    <MenuItem key={o.label} value={o.value}>
                      <div className="flex items-center gap-2">
                        <span
                          className="inline-block size-3.5 rounded-full"
                          style={{
                            backgroundColor: o.color.startsWith("#")
                              ? o.color
                              : `#${o.color}`,
                          }}
                        />
                        <p>{o.label}</p>
                      </div>
                    </MenuItem>
                  ))}
                </Select>
              </div>
            )}
          />
        </div>
        <div className="!space-y-1 w-full xl:max-w-[150px]">
          <FormField
            control={control}
            name="priority"
            errors={errors}
            renderField={(field) => (
              // TODO: Refactor with SelectUI component
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-semibold">اولویت:</span>
                <Select {...field} disabled={isPending} fullWidth size="small">
                  {priorityOptions.map((o) => (
                    <MenuItem key={o.label} value={o.value}>
                      <div className="flex items-center gap-2">
                        <p>{o.label}</p>
                      </div>
                    </MenuItem>
                  ))}
                </Select>
              </div>
            )}
          />
        </div>
        <div className="!space-y-1 w-full xl:max-w-2xs">
          <FormField
            control={control}
            name="taskBoard"
            errors={errors}
            renderField={(field) => (
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-semibold shrink-0">
                  تسک بورد:
                </span>
                <AutocompleteUI
                  {...field}
                  disabled={isPending}
                  fullWidth
                  placeholder="Front-End"
                  selectOption={taskBoardOptions}
                  onLoadMore={loadTaskBoardOptions}
                />
              </div>
            )}
          />
        </div>

        <div className="!space-y-1 w-full xl:max-w-2xs">
          <FormField
            control={control}
            name="taskLabels"
            errors={errors}
            renderField={(field) => (
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-semibold shrink-0">برچسب:</span>
                <AutocompleteMultipleUI
                  {...field}
                  disabled={isPending}
                  fullWidth
                  placeholder="Front-End"
                  selectOption={taskLabelOptions}
                  onLoadMore={loadTaskLabelOptions}
                />
              </div>
            )}
          />
        </div>
        <div className="!space-y-1 w-full xl:max-w-2xs">
          <FormField
            control={control}
            name="customers"
            errors={errors}
            renderField={(field) => (
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-semibold shrink-0">مشتری:</span>
                <AutocompleteMultipleUI
                  {...field}
                  disabled={isPending}
                  fullWidth
                  placeholder="Front-End"
                  selectOption={customerOptions}
                  onLoadMore={loadCustomerOptions}
                />
              </div>
            )}
          />
        </div>
        <div className="!space-y-1 w-full xl:max-w-2xs">
          <FormField
            control={control}
            name="dueDate"
            errors={errors}
            renderField={(field) => (
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-semibold shrink-0">ددلاین:</span>
                <DatePickerUI
                  {...field}
                  disabled={isPending}
                  fullWidth
                  placeholder="14..."
                  mode="single"
                  minimummDate={today}
                />
              </div>
            )}
          />
        </div>
      </div>
      <div className="!space-y-1 w-full">
        <p className="text-sm font-semibold shrink-0">توضیحات:</p>
        <FormField
          control={control}
          name="description"
          errors={errors}
          renderField={(field) => (
            <TextAreaUI
              {...field}
              placeholder="توضیح"
              multiline
              minRows={25}
              maxRows={25}
              maxContextLength={MAX_CONTENT_LENGTH}
            />
          )}
        />
      </div>

      <div className="sticky bottom-0 flex items-center justify-center gap-2">
        <SubmitButtons
          loading={isPending}
          disabled={isPending}
          cancelLabel="برگشت"
          onCancel={() => navigate("/tasks")}
        />
      </div>
    </form>
  );
};

export default EditTaskForm;
