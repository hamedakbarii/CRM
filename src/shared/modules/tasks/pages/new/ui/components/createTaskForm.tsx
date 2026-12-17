import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import moment from "jalali-moment";
import { Checkbox, FormControlLabel, MenuItem, Select } from "@mui/material";

import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { useFormDraft } from "@/shared/hooks/useFormDraft";
import { useTabCtx } from "@/app/providers/tabProvider/hooks";

import { createTask, getTasks } from "../../../../services";
import type { IGetTasksResponse } from "../../../../services/models/getTasks";
import { OrderBy } from "@/shared/constants/enums/orderBy";
import useDebounce from "@/shared/hooks/useDebounce";
import { ICONS } from "@/shared/constants/icons";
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
import {
  AdminRoutes,
  AdminRoutesLabel,
} from "@/app/routes/privateRoutes/admin/types";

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
    handlers: { onCloseTab, onNavigate },
  } = useTabCtx();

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
      employee: "",
      taskBoard: "",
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

  // ─── Latest tasks suggestions for title field ──────────────
  const watchedTitle = useWatch({ control, name: "title" });
  const debouncedTitle = useDebounce(String(watchedTitle ?? ""), 400);
  const [titleSuggestions, setTitleSuggestions] = useState<
    IGetTasksResponse["list"]
  >([]);
  const [isTitleSuggestionsOpen, setIsTitleSuggestionsOpen] = useState(false);
  const titleFieldRef = useRef<HTMLDivElement>(null);

  const {
    isPending: isLoadingTitleSuggestions,
    onSubmit: loadTitleSuggestions,
  } = useAbortableCall(
    async (query: string, { signal }) => {
      const { data } = await getTasks(
        {
          Q: query || undefined,
          OrderBy: OrderBy.Newest,
          PageNumber: 1,
          PageSize: 8,
        },
        { signal },
      );

      return data?.list ?? [];
    },
    (list) => {
      setTitleSuggestions(list);
    },
    (error) => console.log("ERROR_IN_GETTING_TITLE_SUGGESTIONS", error),
  );

  useEffect(() => {
    if (!isTitleSuggestionsOpen) return;

    loadTitleSuggestions(debouncedTitle.trim());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedTitle, isTitleSuggestionsOpen]);

  useEffect(() => {
    if (!isTitleSuggestionsOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (!titleFieldRef.current?.contains(event.target as Node)) {
        setIsTitleSuggestionsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isTitleSuggestionsOpen]);

  const handleOpenSuggestedTask = (
    task: IGetTasksResponse["list"][number],
  ) => {
    const path = `${AdminRoutes.Tasks}/${task.code}`;
    setIsTitleSuggestionsOpen(false);

    const exist = tabItems.find((t) => t.path === path);
    if (!exist) {
      onNavigate({
        title: `${AdminRoutesLabel[AdminRoutes.EditTask]} ${task.title}`,
        path,
      });
    } else {
      navigate(path);
    }
  };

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

      // eslint-disable-next-line react-hooks/set-state-in-effect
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

  // وقتی نوع "باگ" انتخاب می‌شود، اولویت به‌صورت خودکار روی "خیلی فوری" قرار بگیرد
  useEffect(() => {
    if (watchedTaskType === TaskTypes.Bug) {
      setValue("priority", Priority.VeryUrgent);
    }
  }, [watchedTaskType, setValue]);

  return (
    <form
      onSubmit={handleSubmit(onSubmit, onerror)}
      className="relative h-full pt-1.5 space-y-3 overflow-y-auto"
    >
      {/* type */}
      <div className="flex flex-col md:flex-row gap-4">
        <FormField
          control={control}
          name="taskType"
          errors={errors}
          renderField={(field) => (
            <div className="space-y-1! w-full md:max-w-50 flex items-center gap-1.5">
              <span className="text-sm font-semibold">نوع:</span>
              <Select
                {...field}
                disabled={isPending}
                fullWidth
                size="small"
                required
                className="text-[14px]!"
              >
                {taskTypeOptions.map((o) => (
                  <MenuItem
                    key={o.label}
                    value={o.value}
                    className="text-[14px]!"
                  >
                    <div className="flex items-center gap-2">
                      {o.picture}
                      <p>{o.label}</p>
                    </div>
                  </MenuItem>
                ))}
              </Select>
            </div>
          )}
        />

        {/* title */}
        <div className="relative w-full space-y-1!" ref={titleFieldRef}>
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
                onChange={(value) => {
                  field.onChange(value);
                  setIsTitleSuggestionsOpen(true);
                }}
                onFocus={() => setIsTitleSuggestionsOpen(true)}
                onKeyDown={(event) => {
                  if (event.key === "Escape") {
                    setIsTitleSuggestionsOpen(false);
                  }
                }}
                slotProps={{ htmlInput: { autoComplete: "off" } }}
              />
            )}
          />

          {isTitleSuggestionsOpen && (
            <div className="absolute top-full right-0 left-0 z-50 mt-1 max-h-72 overflow-y-auto rounded-md border border-gray-200 bg-white py-1 shadow-lg">
              <div className="px-3 py-1.5 text-[11px] font-semibold text-gray-400">
                آخرین تسک‌ها
              </div>

              {isLoadingTitleSuggestions && titleSuggestions.length === 0 ? (
                <div className="flex items-center justify-center gap-2 py-4 text-xs text-gray-400">
                  <ICONS.Loader className="size-4 animate-spin" />
                  در حال بارگذاری...
                </div>
              ) : titleSuggestions.length === 0 ? (
                <div className="py-4 text-center text-xs text-gray-400">
                  تسکی یافت نشد
                </div>
              ) : (
                titleSuggestions.map((task) => (
                  <button
                    key={task.id}
                    type="button"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => handleOpenSuggestedTask(task)}
                    className="flex w-full cursor-pointer items-center justify-between gap-3 px-3 py-2 text-right transition-colors hover:bg-gray-50"
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span
                        className="size-2 shrink-0 rounded-full"
                        style={{
                          backgroundColor: (
                            TaskStatusColor[task.taskStatus] ?? "#9ca3af"
                          ).trim(),
                        }}
                      />
                      <span className="truncate text-xs text-gray-700">
                        {task.title}
                      </span>
                    </span>

                    <span className="shrink-0 text-[10px] text-gray-400">
                      {task.taskBoardName}
                    </span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        {/* employee */}
        <div className="space-y-1! w-full md:max-w-xs">
          <FormField
            control={control}
            name="employee"
            errors={errors}
            renderField={(field) => (
              <AutocompleteUI
                {...field}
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

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-6 gap-5">
        {/* status */}
        <div className="space-y-1! w-full xl:max-w-2xs">
          <FormField
            control={control}
            name="taskStatus"
            errors={errors}
            renderField={(field) => (
              // TODO: Refactor with SelectUI component
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-semibold">وضعیت:</span>
                <Select
                  {...field}
                  disabled={isPending}
                  fullWidth
                  size="small"
                  required
                >
                  {taskStatusOptions.map((o) => (
                    <MenuItem
                      key={o.label}
                      value={o.value}
                      className="text-[14px]!"
                    >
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
        <div className="space-y-1!">
          <FormField
            control={control}
            name="priority"
            errors={errors}
            renderField={(field) => (
              // TODO: Refactor with SelectUI component
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-semibold">اولویت:</span>
                <Select
                  {...field}
                  disabled={isPending}
                  fullWidth
                  size="small"
                  required
                >
                  {priorityOptions.map((o) => (
                    <MenuItem
                      key={o.label}
                      value={o.value}
                      className="text-[14px]!"
                    >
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
        <div className="space-y-1! w-full xl:max-w-2xs">
          <FormField
            control={control}
            name="taskBoard"
            errors={errors}
            renderField={(field) => (
              <AutocompleteUI
                {...field}
                disabled={isPending}
                required
                fullWidth
                label="بورد تسک"
                placeholder="Front-End"
                selectOption={taskBoardOptions}
                onChange={(o) => {
                  if (o) {
                    loadTaskLabelOptions({
                      PageNumber: 1,
                      PageSize: 10,
                      taskBoardId: o.value,
                    });
                    field.onChange(o);
                  }
                }}
                onLoadMore={loadTaskBoardOptions}
              />
            )}
          />
        </div>
        <div className="space-y-1! w-full xl:max-w-2xs">
          <FormField
            control={control}
            name="taskLabels"
            errors={errors}
            renderField={(field) => (
              <AutocompleteMultipleUI
                {...field}
                disabled={isPending}
                fullWidth
                label="برچسب"
                placeholder="Front-End"
                selectOption={taskLabelOptions}
                onLoadMore={loadTaskLabelOptions}
                value={Array.isArray(field.value) ? field.value : []}
                fontSize="14px"
              />
            )}
          />
        </div>
        <div className="space-y-1! w-full sm:col-span-2 xl:col-span-4 2xl:col-span-2">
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
                placeholder="Front-End"
                value={field.value ?? []}
                selectOption={customerOptions}
                onLoadMore={loadCustomerOptions}
                fontSize="14px"
              />
            )}
          />
        </div>
      </div>

      <div>
        <p className="font-semibold">توضیحات:</p>
        <div className="w-full -mt-7.5">
          <FormField
            control={control}
            name="description"
            errors={errors}
            renderField={(field) => (
              <NewEditor field={field} isLessHeight={false} />
            )}
          />
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <p className="font-semibold">پیوست:</p>
          <FormField
            control={control}
            name="files"
            errors={errors}
            renderField={(field) => (
              <div className="flex items-center gap-2">
                <div>
                  <input
                    type="file"
                    name="file-input"
                    id="file-input"
                    className="w-[0.1px] h-[0.1px] opacity-0 overflow-hidden absolute z-[-1]"
                    onChange={async (e) => {
                      const acceptedFile = e.target.files?.[0];
                      e.target.value = "";
                      console.log("file selected", acceptedFile);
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
                    htmlFor="file-input"
                  >
                    <span>انتخاب فایل</span>
                  </label>
                </div>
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
        <div className="flex items-center gap-2">
          <div className="space-y-1! w-full max-w-xs">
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
                />
              )}
            />
          </div>
          <div className="space-y-1! flex items-center">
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

            {/* should check */}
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
      </div>

      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 flex items-center justify-center gap-2">
        <SubmitButtons
          loading={isPending}
          disabled={isPending}
          cancelLabel="برگشت"
          isShowCancelBtn={false}
          onCancel={() => {
            const path = `${location.pathname}${location.search}`;
            onCloseTab(path);
          }}
          submitColor="black"
        />
      </div>
    </form>
  );
};

export default CreateTaskForm;
