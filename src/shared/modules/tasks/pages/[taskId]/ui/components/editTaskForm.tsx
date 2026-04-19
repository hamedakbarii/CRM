import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import moment from "jalali-moment";
import { Checkbox, FormControlLabel, MenuItem, Select } from "@mui/material";
import { useLocation } from "react-router-dom";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { attachFile, deleteAttachedFile, editTask } from "../../../../services";
import {
  getCustomersSelectList,
  getEmployeeSelectList,
  getTaskBoardSelectList,
  getTaskLabelSelectList,
} from "@/shared/services";
import { utils } from "@hassanmojab/react-modern-calendar-datepicker";
import { convertISOToDayValue } from "@/shared/lib/helper/dateTimeHelper";
import fileHelper from "@/shared/lib/helper/fileHelper";
import { AutocompleteMultipleUI } from "@/shared/ui/autocompleteMultipleUI";
import { FormField } from "@/shared/ui/formField";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { AutocompleteUI } from "@/shared/ui/autoCompleteUI";
import { DatePickerUI } from "@/shared/ui/datePicker";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { useTabCtx } from "@/app/providers/tabProvider/hooks";
import { AddTaskSchema } from "../../../shared/schema";
import {
  TaskStatus,
  TaskStatusLabel,
  TaskStatusColor,
} from "@/shared/constants/enums/taskStatus";
import { Priority, PriorityLabel } from "@/shared/constants/enums/priority";
import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";
import { IFile, ILoadMoreParams } from "@/shared/constants/types";
import { IGetTaskResponse } from "../../../../services/models/getTask";
import { AdminRoutes } from "@/app/routes/privateRoutes/admin/types";

import {
  TaskTypes,
  TaskTypesIcons,
  TaskTypesLabel,
} from "@/shared/constants/enums/taskType";
import { FilePreview } from "@/shared/ui/filePreview";
import { ICONS } from "@/shared/constants/icons";
import ImageTextEditor from "../../../new/ui/components/imageTextEditor";
import { toPersianDigit } from "@/shared/lib/helper/stringHelper";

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

const taskTypeOptions = Object.entries(TaskTypes)
  .filter(([, v]) => typeof v === "number")
  .map(([, v]) => ({
    label: TaskTypesLabel[v as TaskTypes],
    value: v as TaskTypes,
    picture: TaskTypesIcons[v as TaskTypes],
  }));

const today = utils("fa").getToday();

type IForm = z.infer<typeof AddTaskSchema>;

const EditTaskForm = ({ task }: EditTaskProps) => {
  // --- دو استیت جداگانه برای فایل‌ها ---
  const [serverFiles, setServerFiles] = useState<IFile[]>([]); // فایل‌های موجود روی سرور
  const [newFiles, setNewFiles] = useState<IFile[]>([]); // فایل‌های جدید (آپلود نشده)

  const uploadTaskFiles = async (taskId: number, files: IFile[]) => {
    const uploadedIds: number[] = [];

    for (const file of files) {
      try {
        const res = await attachFile({
          taskId,
          file: file.file,
          fileName: file.fileName,
          fileExtension: file.fileExtension,
        });
        console.log("uploaded:", res.data);
        uploadedIds.push(res.data);
      } catch (err) {
        console.error("upload failed:", file.fileName, err);
        toast.error(`خطا: ${file.fileName}`);
      }
    }
    return uploadedIds;
  };

  const [copied, setCopied] = useState(false);
  const {
    states: { tabItems },
    handlers: { onCloseTab },
  } = useTabCtx();

  const location = useLocation();

  console.log("task==>", task);

  // --- حذف کامل فایل‌ها از react-hook-form ---
  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
    clearErrors,
    getValues,
    setValue,
  } = useForm<IForm>({
    defaultValues: {
      title: task?.title ?? "",
      taskStatus: task?.taskStatus ?? TaskStatus.Todo,
      priority: task?.priority ?? Priority.Unspecified,
      dueDate: task?.dueDate ? convertISOToDayValue(task.dueDate) : null,
      taskBoard: task
        ? { label: task.taskBoardName, value: task.taskBoardId }
        : undefined,
      employee: task
        ? { label: task.employeeName, value: task.employeeId }
        : undefined,
      customers: task
        ? task.customers.map((c) => ({
            label: c.name,
            value: c.id,
          }))
        : null,
      taskLabels: task
        ? task.lables.map((c) => ({
            label: c.name,
            value: c.id,
          }))
        : undefined,
      taskType: task ? task.type : TaskTypes.Bug,
      description: task?.description ?? "",
      // files حذف شد
      isReviewed: task ? task.isReviewed : false,
      isTested: task ? task.isTested : false,
    },
    resolver: zodResolver(AddTaskSchema),
  });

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
    params: ILoadMoreParams & { taskBoardId?: number },
    signal?: AbortSignal
  ) => {
    const taskBoardId = getValues("taskBoard.value");
    const { data } = await getTaskLabelSelectList(
      {
        Q: params.searchedValue,
        TaskBoardId: params.taskBoardId ?? taskBoardId ?? undefined,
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

  const loadEmployeeOptions = async (
    params: ILoadMoreParams,
    signal?: AbortSignal
  ) => {
    const { data } = await getEmployeeSelectList(
      {
        Q: params.searchedValue,
        PageNumber: params.PageNumber,
        PageSize: params.PageSize,
      },
      { signal }
    );
    if (!data) return;
    const newOptions = data.list.map((u) => ({
      label: u.employeeName,
      value: u.employeeId,
    }));
    setEmployeeOptions((prev) =>
      params.PageNumber === 1 ? [...newOptions] : [...prev, ...newOptions]
    );
    return data;
  };

  const resetForm = () => {
    reset();
    clearErrors();
    setServerFiles([]);
    setNewFiles([]);
  };

  const { isPending, onSubmit } = useAbortableCall(
    async (values: IForm, { signal }) => {
      if (!task) return;

      console.log("submit clicked");
      console.log("New files count:", newFiles.length);

      // فقط فایل‌های جدید را آپلود کن
      let newFileIds: number[] = [];
      if (newFiles.length > 0) {
        newFileIds = await uploadTaskFiles(task.id, newFiles);
      }

      const dueDate = values.dueDate
        ? moment(
            `${values.dueDate.year}/${values.dueDate.month}/${values.dueDate.day}`,
            "jYYYY/jMM/jDD"
          ).toISOString()
        : null;

      const { message, data } = await editTask(
        {
          id: task.id,
          title: values.title,
          taskBoardId: values.taskBoard.value,
          taskStatus: values.taskStatus,
          priority: values.priority,
          type: values.taskType,
          dueDate: dueDate ?? undefined,
          employeeId: values.employee.value,
          taskLabelId: values.taskLabels?.map((l) => l.value) ?? [],
          customerIds:
            values.customers && values.customers.length > 0
              ? values.customers.map((c) => c.value)
              : undefined,
          description: values.description ?? undefined,
          ...(newFileIds.length > 0 && { fileIds: newFileIds }),
        },
        { signal }
      );
      console.log("message", message, "data", data);
      return message;
    },
    (message) => {
      if (message) toast.success(message);
      const path = location.pathname;
      onCloseTab(path);
      resetForm();
    }
  );

  // مقداردهی اولیه فایل‌های سرور هنگام تغییر task
  useEffect(() => {
    if (!task) return;
    const initialServerFiles =
      task.files?.filter((f) => f.file).map((f) => ({
        id: f.id,
        file: f.file,
        fileName: f.fileName,
        fileExtension: f.fileExtension,
      })) ?? [];
    setServerFiles(initialServerFiles);
    setNewFiles([]); // پاک کردن فایل‌های جدید هنگام تغییر تسک
  }, [task]);

  useEffect(() => {
    if (!task) return;
    const path = `${AdminRoutes.Tasks}/${task.id}`;
    const exist = Boolean(tabItems.find((t) => t.path === path));
    if (!exist) resetForm();
  }, [location.pathname, task, tabItems]);

  const handleCopyToClipboard = async () => {
    const values = getValues();

    const formatDate = (date?: {
      year: number;
      month: number;
      day: number;
    } | null) => {
      if (!date) return "-";
      return `${date.year}/${date.month}/${date.day}`;
    };

    const taskInfo = `
📌 تسک شماره: ${task?.id ?? "-"}
📝 عنوان: ${values.title ?? "-"}
🧩 نوع: ${TaskTypesLabel[values.taskType]}
📊 وضعیت: ${TaskStatusLabel[values.taskStatus]}
⚡ اولویت: ${PriorityLabel[values.priority]}
📁 بورد: ${values.taskBoard?.label ?? "-"}
👤 کاربر: ${values.employee?.label ?? "-"}
👥 مشتریان: ${values.customers?.map((c) => c.label).join(", ") ?? "-"}
🏷 برچسب‌ها: ${values.taskLabels?.map((l) => l.label).join(", ") ?? "-"}
📅 تاریخ سررسید: ${formatDate(values.dueDate)}
🧪 تست شده: ${values.isTested ? "بله" : "خیر"}
🔍 نیاز به بررسی: ${values.isReviewed ? "بله" : "خیر"}
  `.trim();

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(taskInfo);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = taskInfo;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }
      setCopied(true);
      toast.success("اطلاعات تسک کپی شد");
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Copy failed:", err);
      toast.error("خطا در کپی کردن اطلاعات");
    }
  };

  const onerror = (err: any) => {
    console.log("❌ Form Error:", err);
    if (err?.name === "AbortError") {
      toast.error("درخواست لغو شد");
    } else {
      toast.error("خطا در ویرایش تسک");
    }
  };

  const handleRemoveFile = async (file: IFile, isServerFile: boolean) => {
    try {
      if (isServerFile && task?.id) {
        // حذف از سرور
        await deleteAttachedFile({
          taskId: task.id,
          fileId: file.id,
        });
        setServerFiles((prev) => prev.filter((f) => f.id !== file.id));
        toast.success("فایل از سرور حذف شد");
      } else {
        // حذف از فایل‌های جدید (محلی)
        setNewFiles((prev) => prev.filter((f) => f.id !== file.id));
        toast.success("فایل حذف شد");
      }
    } catch (err) {
      console.error(err);
      toast.error("خطا در حذف فایل");
    }
  };

  // اضافه کردن فایل جدید (از طریق انتخاب فایل یا ImageTextEditor)
  const addNewFile = (file: IFile) => {
    setNewFiles((prev) => [...prev, file]);
  };

  // هماهنگی با ImageTextEditor (تصاویر جدید فقط در newFiles قرار می‌گیرند)
  const handleImagesChange = (images: IFile[]) => {
    // images شامل فایل‌های base64 جدید است (نه فایل‌های سرور)
    setNewFiles((prev) => {
      // جلوگیری از تکرار بر اساس id موقت
      const existingIds = new Set(prev.map((f) => f.id));
      const uniqueNew = images.filter((img) => !existingIds.has(img.id));
      return [...prev, ...uniqueNew];
    });
  };

  return (
    <div className="flex flex-col pt-4">
      <div
        className="cursor-pointer hover:text-blue-600 transition-colors flex gap-2 items-center mb-2"
        onClick={handleCopyToClipboard}
        title="کپی اطلاعات تسک"
      >
        <p className="text-sm">
          تسک شماره : {toPersianDigit(String(task?.id))}
        </p>
        {copied ? <ICONS.Check className=" text-green-400" /> : <ICONS.Copy size={15} />}
      </div>
      <form
        onSubmit={handleSubmit(onSubmit, onerror)}
        className="h-full p-1.5 space-y-3"
      >
        <div className="flex flex-col md:flex-row gap-4">
          <FormField
            control={control}
            name="taskType"
            errors={errors}
            renderField={(field) => (
              <div className="!space-y-1 w-full md:max-w-50 flex items-center gap-1.5">
                <span className="text-sm font-semibold">نوع:</span>
                <Select
                  {...field}
                  disabled={isPending}
                  fullWidth
                  size="small"
                  required
                >
                  {taskTypeOptions.map((o) => (
                    <MenuItem key={o.label} value={o.value}>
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
          <div className="!space-y-1 w-full">
            <FormField
              control={control}
              name="title"
              errors={errors}
              renderField={(field) => (
                <TextFieldUI
                  {...field}
                  disabled={isPending}
                  label="عنوان"
                  placeholder="Task1"
                  required
                />
              )}
            />
          </div>
          <div className="!space-y-1 w-full md:max-w-xs">
            <FormField
              control={control}
              name="employee"
              errors={errors}
              renderField={(field) => (
                <AutocompleteUI
                  {...field}
                  value={field.value ?? null}
                  fullWidth
                  disabled={isPending}
                  label="کاربر"
                  placeholder="user1.."
                  selectOption={employeeOptions}
                  required
                  onLoadMore={loadEmployeeOptions}
                />
              )}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-6 gap-5">
          <div className="!space-y-1 w-full xl:max-w-2xs">
            <FormField
              control={control}
              name="taskStatus"
              errors={errors}
              renderField={(field) => (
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
          <div className="!space-y-1">
            <FormField
              control={control}
              name="priority"
              errors={errors}
              renderField={(field) => (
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
                <AutocompleteUI
                  {...field}
                  value={field.value ?? null}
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
                    }
                    field.onChange(o);
                    setValue("taskLabels", []);
                  }}
                  onLoadMore={loadTaskBoardOptions}
                />
              )}
            />
          </div>
          <div className="!space-y-1 w-full xl:max-w-2xs">
            <FormField
              control={control}
              name="taskLabels"
              errors={errors}
              renderField={(field) => (
                <AutocompleteMultipleUI
                  {...field}
                  value={field.value ?? null}
                  disabled={isPending}
                  fullWidth
                  label="برچسب"
                  placeholder="Front-End"
                  selectOption={taskLabelOptions}
                  onLoadMore={loadTaskLabelOptions}
                  required
                />
              )}
            />
          </div>
          <div className="!space-y-1 w-full sm:col-span-2 xl:col-span-4 2xl:col-span-2">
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
        </div>

        <div className="space-y-2">
          <p className="font-semibold">توضیحات:</p>
          <div className="space-y-2 w-full">
            <FormField
              control={control}
              name="description"
              errors={errors}
              renderField={(field) => (
                <ImageTextEditor
                  field={field}
                  onImagesChange={handleImagesChange}
                />
              )}
            />
          </div>
        </div>

        <div className="flex flex-col justify-center items-start gap-3">
          <div className="space-y-1 flex items-center gap-2 mt-5">
            <p className="font-semibold">پیوست:</p>
            <div className="flex items-center gap-2 flex-wrap">
              <div>
                <input
                  type="file"
                  id="file-input"
                  className="w-[0.1px] h-[0.1px] opacity-0 overflow-hidden absolute z-[-1]"
                  onChange={async (e) => {
                    const selectedFile = e.target.files?.[0];
                    if (!selectedFile) return;
                    try {
                      const base64String = await new Promise<string>(
                        (resolve, reject) => {
                          const reader = new FileReader();
                          reader.onload = () => {
                            const result = reader.result as string;
                            const rawBase64 = result.split(",")[1];
                            resolve(rawBase64);
                          };
                          reader.onerror = reject;
                          reader.readAsDataURL(selectedFile);
                        }
                      );
                      const fileExtension = selectedFile.name
                        .split(".")
                        .pop()
                        ?.toLowerCase() || "";
                      const newFile: IFile = {
                        id: Date.now(), // id موقت
                        fileName: selectedFile.name,
                        file: base64String,
                        fileExtension: `.${fileExtension}`,
                      };
                      addNewFile(newFile);
                      e.target.value = "";
                    } catch (error) {
                      console.error("خطا در خواندن فایل:", error);
                      toast.error("خطا در بارگذاری فایل");
                    }
                  }}
                  disabled={isPending}
                />
                <label
                  htmlFor="file-input"
                  className="cursor-pointer inline-flex items-center rounded-md text-xs font-semibold text-gray-50 py-2 px-3 bg-gray-600 hover:bg-gray-600/60 transition-colors duration-300"
                >
                  <span>انتخاب فایل</span>
                </label>
              </div>

              {/* نمایش فایل‌های سرور */}
              {serverFiles.map((file) => (
                <FilePreview
                  key={file.id}
                  file={file}
                  isServerFile={true}
                  onRemove={() => handleRemoveFile(file, true)}
                />
              ))}
              {/* نمایش فایل‌های جدید */}
              {newFiles.map((file) => (
                <FilePreview
                  key={file.id}
                  file={file}
                  isServerFile={false}
                  onRemove={() => handleRemoveFile(file, false)}
                />
              ))}
            </div>
          </div>

          <div className="flex w-full gap-2">
            <div className="!space-y-1 w-full max-w-xs">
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

            <div className="!space-y-1 flex items-center">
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

        <div className="fixed bottom-0 left-1/4 -translate-x-1/4 z-20 bg-white w-[calc(100%-80px)] flex justify-center">
          <SubmitButtons
            loading={isPending}
            disabled={isPending}
            isShowCancelBtn={false}
          />
        </div>
      </form>
    </div>
  );
};

export default EditTaskForm;