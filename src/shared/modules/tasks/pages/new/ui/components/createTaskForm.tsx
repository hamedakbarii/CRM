import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useEffect, useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import moment from "jalali-moment";
import { Checkbox, FormControlLabel, MenuItem } from "@mui/material";

import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { useFormDraft } from "@/shared/hooks/useFormDraft";
import { useTabCtx } from "@/app/providers/tabProvider/hooks";

import { createTask } from "../../../../services";
import {
  getCustomersSelectList,
  getEmployeeSelectList,
  getTaskBoardSelectList,
  getTaskLabelSelectList,
} from "@/shared/services";
import { utils } from "@hassanmojab/react-modern-calendar-datepicker";
import fileHelper from "@/shared/lib/helper/fileHelper";
import localStorageUtils from "@/shared/lib/utils/localStorage";

import { FormField } from "@/shared/ui/formField";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { SelectFieldUI } from "@/shared/ui/selectFieldUI";
import { AutocompleteUI } from "@/shared/ui/autoCompleteUI";
import { DatePickerUI } from "@/shared/ui/datePicker";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { AutocompleteMultipleUI } from "@/shared/ui/autocompleteMultipleUI";

import { AddTaskSchema } from "../../../shared/schema";
import {
  TaskStatus,
  TaskStatusLabel,
  TaskStatusColor,
} from "@/shared/constants/enums/taskStatus";
import { Priority, PriorityLabel } from "@/shared/constants/enums/priority";
import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";
import { ILoadMoreParams } from "@/shared/constants/types";
import { AdminRoutes } from "@/app/routes/privateRoutes/admin/types";

import {
  TaskTypes,
  TaskTypesLabel,
  TaskTypesIcons,
} from "@/shared/constants/enums/taskType";
import { localStoragesName } from "@/shared/constants/enums";
import { ITaskFields } from "../../../shared/types";
import { FilePreview } from "@/shared/ui/filePreview";
import NewEditor from "./NewEditor";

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
const taskTypeOptions = Object.entries(TaskTypes)
  .filter(([, v]) => typeof v === "number")
  .map(([, v]) => ({
    label: TaskTypesLabel[v as TaskTypes],
    value: v as TaskTypes,
    picture: TaskTypesIcons[v as TaskTypes],
  }));
const today = utils("fa").getToday();
type IForm = z.infer<typeof AddTaskSchema>;

const CreateTaskForm = () => {
  const {
    states: { tabItems },
    handlers: { onCloseTab },
  } = useTabCtx();

  const [taskBoardOptions, setTaskBoardOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);
  const [taskLabelOptions, setTaskLabelOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);
  const [customerOptions, setCustomerOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);
  const [employeeOptions, setEmployeeOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);

  const storedFields = localStorageUtils.getItem(
    localStoragesName.taskFieldsKey,
  ) as ITaskFields | undefined;
  const storedTaskType = storedFields?.taskType;

  const location = useLocation();
  const [searchParams] = useSearchParams();

  const form = useForm<any>({
    defaultValues: {
      title: "",
      taskType: storedTaskType ?? TaskTypes.Task,
      taskStatus: TaskStatus.Pending,
      priority: Priority.Medium,
      dueDate: null,
      customers: null,
      taskLabels: [],
      employee: null,
      taskBoard: null,
      description: "",
      files: null,
      isReviewed: false,
      isTested: false,
    },
    resolver: zodResolver(AddTaskSchema),
  });

  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
    clearErrors,
    getValues,
    setValue,
    watch,
  } = form;

  const { clearDraft, markAsSubmitted } = useFormDraft<IForm>({
    draftKey: "create-task-draft",
    form,
    excludeFields: ["files"],
    onRestore: (draft) => {
      console.log("Draft restored:", draft);
    },
  });

  const loadTaskBoardOptions = async (
    params: ILoadMoreParams,
    signal?: AbortSignal,
  ) => {
    const { data } = await getTaskBoardSelectList(
      {
        Q: params.searchedValue,
        PageNumber: params.PageNumber,
        PageSize: params.PageSize,
      },
      { signal },
    );
    if (!data) return;

    const newOptions = data.list.map((u) => ({
      label: u.name,
      value: u.id,
    }));

    setTaskBoardOptions((prev) =>
      params.PageNumber === 1 ? [...newOptions] : [...prev, ...newOptions],
    );

    return data;
  };

  const loadTaskLabelOptions = async (
    params: ILoadMoreParams & { taskBoardId?: number },
    signal?: AbortSignal,
  ) => {
    const taskBoardId = getValues("taskBoard.value");
    const { data } = await getTaskLabelSelectList(
      {
        Q: params.searchedValue,
        TaskBoardId: params.taskBoardId ?? taskBoardId ?? undefined,
        PageNumber: params.PageNumber,
        PageSize: params.PageSize,
      },
      { signal },
    );
    if (!data) return;

    const newOptions = data.list.map((u) => ({
      label: u.name,
      value: u.id,
    }));

    setTaskLabelOptions((prev) =>
      params.PageNumber === 1 ? [...newOptions] : [...prev, ...newOptions],
    );

    return data;
  };

  useEffect(() => {
    if (storedFields?.taskBoard?.value) {
      setValue("taskBoard", storedFields.taskBoard);

      loadTaskLabelOptions({
        PageNumber: 1,
        PageSize: 100,
        taskBoardId: storedFields.taskBoard.value,
      });
    }
  }, []);

  const loadCustomerOptions = async (
    params: ILoadMoreParams,
    signal?: AbortSignal,
  ) => {
    const { data } = await getCustomersSelectList(
      {
        Q: params.searchedValue,
        PageNumber: params.PageNumber,
        PageSize: params.PageSize,
      },
      { signal },
    );
    if (!data) return;

    const newOptions = data.list.map((u) => ({
      label: u.name,
      value: u.id,
    }));

    setCustomerOptions((prev) =>
      params.PageNumber === 1 ? [...newOptions] : [...prev, ...newOptions],
    );

    return data;
  };

  const loadEmployeeOptions = async (
    params: ILoadMoreParams,
    signal?: AbortSignal,
  ) => {
    const { data } = await getEmployeeSelectList(
      {
        Q: params.searchedValue,
        PageNumber: params.PageNumber,
        PageSize: params.PageSize,
      },
      { signal },
    );
    if (!data) return;

    const newOptions = data.list.map((u) => ({
      label: u.employeeName,
      value: u.employeeId,
    }));

    setEmployeeOptions((prev) =>
      params.PageNumber === 1 ? [...newOptions] : [...prev, ...newOptions],
    );

    return data;
  };

  const resetForm = () => {
    reset();
    clearErrors();
  };

  const syncCustomers = () => {
    const customerId = searchParams.get("customerId");
    const customerName = searchParams.get("customerName");
    if (!customerId || !customerName) return;

    const newObj = { label: customerName, value: Number(customerId) };
    setValue("customers", [newObj]);
  };

  const { isPending, onSubmit } = useAbortableCall(
    async (values: IForm, { signal }) => {
      const date = values.dueDate;

      const dueDate = date
        ? moment(
            `${date.year}/${date.month}/${date.day}`,
            "jYYYY/jMM/jDD",
          ).toISOString()
        : null;

      const { message } = await createTask(
        {
          title: values.title,
          taskBoardId: values.taskBoard.value,
          taskStatus: values.taskStatus,
          priority: values.priority,
          dueDate: dueDate ?? undefined,
          employeeId: values.employee.value,
          type: values.taskType,
          taskLabelId: values?.taskLabels
            ? values?.taskLabels.map((l) => l.value)
            : undefined,
          customerIds: values.customers
            ? values.customers.map((c) => c.value)
            : undefined,
          description: values.description ?? undefined,
          file: values.files
            ? values.files.map((f) => ({
                file: f.file,
                fileName: f.fileName,
                fileExtension: f.fileExtension,
              }))
            : undefined,
        },
        { signal },
      );

      if (message) {
        markAsSubmitted();
        clearDraft();

        localStorageUtils.setItem(localStoragesName.taskFieldsKey, {
          taskBoard: values.taskBoard,
          employee: values.employee,
          taskType: values.taskType,
          taskLabels: values.taskLabels,
        });
      }
      return message;
    },
    (message) => {
      if (message) toast.success(message);
      const path = `${location.pathname}${location.search}`;
      onCloseTab(path);
      resetForm();
    },
  );

  const onerror = (err) => {
    console.log(err);
  };

  useEffect(() => {
    const exist = Boolean(tabItems.find((t) => t.path === AdminRoutes.NewTask));
    if (!exist) resetForm();
  }, [location.pathname]);

  useEffect(() => {
    syncCustomers();
  }, [searchParams]);

  const watchedTaskType = watch("taskType");

  useEffect(() => {
    if (watchedTaskType === TaskTypes.Bug) {
      setValue("priority", Priority.VeryUrgent);
    }
  }, [watchedTaskType, setValue]);

  return (
    <form
      onSubmit={handleSubmit(onSubmit, onerror)}
      className="h-full space-y-3"
    >
      <div className="w-full grid grid-cols-5 gap-2">
        {/* type */}
        <div>
          <FormField
            control={control}
            name="taskType"
            errors={errors}
            renderField={(field) => (
              <div className="w-full">
                <SelectFieldUI
                  {...field}
                  label="نوع"
                  required
                  error={!!errors.taskType}
                  disabled={isPending}
                >
                  {taskTypeOptions.map((o) => (
                    <MenuItem key={o.label} value={o.value}>
                      <div className="flex items-center gap-2">
                        {o.picture}
                        <p>{o.label}</p>
                      </div>
                    </MenuItem>
                  ))}
                </SelectFieldUI>
              </div>
            )}
          />
        </div>

        {/* title */}
        <div className="col-span-3">
          <FormField
            control={control}
            name="title"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI
                {...field}
                disabled={isPending}
                label="عنوان"
                placeholder="تسک"
                required
                fullWidth
                slotProps={{ htmlInput: { autoComplete: "off" } }}
              />
            )}
          />
        </div>

        {/* employee */}
        <div>
          <FormField
            control={control}
            name="employee"
            errors={errors}
            renderField={(field) => (
              <AutocompleteUI
                {...field}
                value={field.value || null}
                fullWidth
                disabled={isPending}
                label="کاربر"
                placeholder="کاربر.."
                selectOption={employeeOptions}
                required
                onLoadMore={loadEmployeeOptions}
              />
            )}
          />
        </div>
      </div>

      <div className="w-full grid grid-cols-5 gap-2">
        {/* Status */}
        <div className="!space-y-1 w-full">
          <FormField
            control={control}
            name="taskStatus"
            errors={errors}
            renderField={(field) => (
              <SelectFieldUI
                {...field}
                label="وضعیت"
                required
                error={!!errors.taskStatus}
                disabled={isPending}
                className="min-w-0"
                sx={{
                  minWidth: 0,
                  "& .MuiSelect-select": {
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  },
                }}
              >
                {taskStatusOptions.map((o) => (
                  <MenuItem key={o.label} value={o.value}>
                    <div className="flex items-center gap-2">
                      <span
                        className="inline-block size-3.5 rounded-full"
                        style={{
                          backgroundColor: o.color.startsWith("#")
                            ? o.color
                            : `#${o.color} `,
                        }}
                      />
                      <p>{o.label}</p>
                    </div>
                  </MenuItem>
                ))}
              </SelectFieldUI>
            )}
          />
        </div>

        {/* Priority */}
        <div className="!space-y-1">
          <FormField
            control={control}
            name="priority"
            errors={errors}
            renderField={(field) => (
              <SelectFieldUI
                {...field}
                label="اولویت"
                required
                error={!!errors.priority}
                disabled={isPending}
              >
                {priorityOptions.map((o) => (
                  <MenuItem key={o.label} value={o.value}>
                    <div className="flex items-center gap-2">
                      <p>{o.label}</p>
                    </div>
                  </MenuItem>
                ))}
              </SelectFieldUI>
            )}
          />
        </div>

        {/* TaskBoard */}
        <div className="!space-y-1 w-full xl:max-w-2xs">
          <FormField
            control={control}
            name="taskBoard"
            errors={errors}
            renderField={(field) => (
              <AutocompleteUI
                {...field}
                value={field.value || null}
                disabled={isPending}
                fullWidth
                label="بورد تسک"
                placeholder="Front-End"
                selectOption={taskBoardOptions}
                required
                onChange={(o) => {
                  if (o) {
                    loadTaskLabelOptions({
                      PageNumber: 1,
                      PageSize: 10,
                      taskBoardId: o.value,
                    });
                  }
                  field.onChange(o);
                  setValue("taskLabels", []);
                }}
                onLoadMore={loadTaskBoardOptions}
              />
            )}
          />
        </div>

        {/* Customer */}
        <div className="!space-y-1 w-full ">
          <FormField
            control={control}
            name="customers"
            errors={errors}
            renderField={(field) => (
              <AutocompleteMultipleUI
                {...field}
                disabled={isPending}
                fullWidth
                label="مشتری"
                placeholder="مشتری"
                value={field.value ?? []}
                selectOption={customerOptions}
                onLoadMore={loadCustomerOptions}
              />
            )}
          />
        </div>

        {/* TaskLabels */}
        <div className="!space-y-1 w-full xl:max-w-2xs">
          <FormField
            control={control}
            name="taskLabels"
            errors={errors}
            renderField={(field) => (
              <AutocompleteMultipleUI
                {...field}
                value={Array.isArray(field.value) ? field.value : []}
                disabled={isPending}
                fullWidth
                label="برچسب"
                placeholder="Front-End"
                selectOption={taskLabelOptions}
                onLoadMore={loadTaskLabelOptions}
              />
            )}
          />
        </div>
      </div>

      {/* Description (Editor) */}
      <div className="min-w-0">
        <p>توضیحات:</p>
        <div className="w-full min-w-0 mt-[-25px]">
          <FormField
            control={control}
            name="description"
            errors={errors}
            renderField={(field) => (
              <NewEditor field={field} isLessHeight={false} height="470px" />
            )}
          />
        </div>
      </div>

      {/* Attachment ...*/}
      <div className="flex flex-col justify-center items-start gap-3 mt-[-25px]">
        <div className="flex w-full gap-2">
          {/* dueDate */}
          <div className="w-full max-w-xs">
            <FormField
              control={control}
              name="dueDate"
              errors={errors}
              renderField={(field) => (
                <DatePickerUI
                  {...field}
                  disabled={isPending}
                  fullWidth
                  label="تاریخ سر رسید"
                  mode="single"
                  minimummDate={today}
                  calendarPopperPosition="top"
                />
              )}
            />
          </div>

          <div className="flex items-center">
            {/* isTested */}
            <FormField
              control={control}
              name="isTested"
              errors={errors}
              renderField={(field) => (
                <FormControlLabel
                  disabled={isPending}
                  label="تست شده"
                  control={
                    <Checkbox
                      {...field}
                      size="small"
                      checked={field.value}
                      onChange={(_, c) => field.onChange(c)}
                    />
                  }
                />
              )}
            />

            {/* isReviewed */}
            <FormField
              control={control}
              name="isReviewed"
              errors={errors}
              renderField={(field) => (
                <FormControlLabel
                  disabled={isPending}
                  label="نیاز به بررسی"
                  control={
                    <Checkbox
                      {...field}
                      checked={field.value}
                      size="small"
                      onChange={(_, c) => field.onChange(c)}
                    />
                  }
                />
              )}
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <p className="font-semibold">پیوست:</p>
          <FormField
            control={control}
            name="files"
            errors={errors}
            renderField={(field) => (
              <div className="flex items-center gap-2 flex-wrap">
                <input
                  type="file"
                  name="file-input"
                  id="create-task-file-input"
                  className="w-[0.1px] h-[0.1px] opacity-0 overflow-hidden absolute z-[-1]"
                  onChange={async (e) => {
                    const acceptedFile = e.target.files?.[0];
                    e.target.value = "";
                    if (!acceptedFile) return;

                    const base64 = (
                      (await fileHelper().toBase64(acceptedFile)) as string
                    )
                      .replace("data:image/jpeg;base64,", "")
                      .replace("data:image/png;base64,", "")
                      .replace("data:application/pdf;base64,", "");

                    const result: any = {
                      name: acceptedFile.name,
                      type: acceptedFile.type,
                      base64,
                      path: acceptedFile.name,
                    };

                    const lastItem = field.value
                      ? field.value.at(-1)
                      : undefined;

                    const fileArray = field.value ? [...field.value] : [];
                    const newFile = {
                      id: lastItem ? lastItem.id + 1 : 1,
                      fileName: result.name,
                      file: result.base64,
                      fileExtension: `.${(
                        result.path.split(".").pop() || "png"
                      ).toLocaleLowerCase()}`,
                    };
                    fileArray.push(newFile);
                    field.onChange(fileArray);
                  }}
                />
                <label
                  className="cursor-pointer inline-flex items-center rounded-md text-xs font-semibold text-gray-50 py-2 px-3 bg-gray-600 hover:bg-gray-600/60 transition-colors duration-300"
                  htmlFor="create-task-file-input"
                >
                  <span>انتخاب فایل</span>
                </label>

                {field.value?.map((file) => {
                  const isServerFile = file.file?.startsWith("/");

                  return (
                    <FilePreview
                      key={file.id}
                      file={file}
                      isServerFile={isServerFile}
                      onRemove={() => {
                        if (!field.value) return;
                        const newFiles = [...field.value].filter(
                          (f) => f.id !== file.id,
                        );
                        if (newFiles.length === 0) return field.onChange(null);
                        field.onChange(newFiles);
                      }}
                    />
                  );
                })}
              </div>
            )}
          />
        </div>
      </div>

      <div className="fixed bottom-0 left-1/4 -translate-x-1/4 z-20 w-[calc(100%-80px)] flex justify-center pointer-events-none">
        <div className="pointer-events-auto w-fit">
          <SubmitButtons
            loading={isPending}
            disabled={isPending}
            isShowCancelBtn={false}
          />
        </div>
      </div>
    </form>
  );
};

export default CreateTaskForm;
