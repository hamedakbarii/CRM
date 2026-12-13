import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import moment from "jalali-moment";
import {
  Checkbox,
  FormControlLabel,
  MenuItem,
  Select,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
} from "@mui/material";
import { useLocation } from "react-router-dom";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import {
  attachFile,
  deleteAttachedFile,
  editTask,
  getTaskPrioritization,
  sendForCompletedTask,
  updateTaskPriorization,
} from "../../../../services";
import { ITaskPrioritizationOption } from "../../../../services/models/getTaskPrioritization";
import {
  getCustomersSelectList,
  getEmployeeSelectList,
  getTaskBoardSelectList,
  getTaskLabelSelectList,
} from "@/shared/services";
import { utils } from "@hassanmojab/react-modern-calendar-datepicker";
import {
  convertISOToDayValue,
  toPersianDigits,
} from "@/shared/lib/helper/dateTimeHelper";
import { AutocompleteMultipleUI } from "@/shared/ui/autocompleteMultipleUI";
import { FormField } from "@/shared/ui/formField";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { AutocompleteUI } from "@/shared/ui/autoCompleteUI";
import { DatePickerUI } from "@/shared/ui/datePicker";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { useTabCtx } from "@/app/providers/tabProvider/hooks";
import { DialogUI } from "@/shared/ui/dialogUI";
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
import {
  TaskTypes,
  TaskTypesIcons,
  TaskTypesLabel,
} from "@/shared/constants/enums/taskType";
import { ICONS } from "@/shared/constants/icons";
import { toPersianDigit } from "@/shared/lib/helper/stringHelper";
import { Image } from "lucide-react";
import { FilePreview } from "@/shared/ui/filePreview";
import { ButtonUI } from "@/shared/ui/buttonUI";
import NewEditor from "../../../new/ui/components/NewEditor";
import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import { TooltipUI } from "@/shared/ui/tooltipUI";
import ShowCommentModal from "./showCommentModal";
import ArchivedCommentModal from "./ArchivedCommentModal";
import CheckListModal from "./checklistModal";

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

type IForm = z.infer<typeof AddTaskSchema> & {
  isArchivedReason?: string;
};

const getTaskFormValues = (task: IGetTaskResponse | null) => ({
  title: task?.title ?? "",
  taskStatus: task?.taskStatus ?? TaskStatus.Pending,
  priority: task?.priority ?? Priority.Medium,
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
  isReviewed: task ? task.isReviewed : false,
  isTested: task ? task.isTested : false,
  reasonForReferral: "",
  isArchived: task?.isArchived,
  isArchivedReason: "",
});

const EditTaskForm = ({ task }: EditTaskProps) => {
  const { userType } = useAppSelector((s) => s.user);
  const isAdmin = userType === 2;
  const [serverFiles, setServerFiles] = useState<any[]>([]);
  const [newFiles, setNewFiles] = useState<IFile[]>([]);
  const [isFileUploading, setIsFileUploading] = useState(false);
  const [openFileDialog, setOpenFileDialog] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [copied, setCopied] = useState(false);
  const [selectedChecklistIds, setSelectedChecklistIds] = useState<number[]>(
    [],
  );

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
  const [pendingEmployeeChange, setPendingEmployeeChange] = useState<{
    newEmployee: any;
    oldEmployee: any;
  } | null>(null);
  const [showCommentModal, setShowCommentModal] = useState<boolean>(false);
  const [isShowArchivedCommentModal, setIsShowArchivedCommentModal] =
    useState(false);
  const [isCheckListModalOpen, setIsCheckListModalOpen] = useState(false);
  const [prioritizationOptions, setPrioritizationOptions] = useState<
    ITaskPrioritizationOption[]
  >([]);
  const [selectedPrioritization, setSelectedPrioritization] = useState<
    number | ""
  >("");
  const [isSavingPrioritization, setIsSavingPrioritization] = useState(false);

  const {
    handlers: { onCloseTab },
  } = useTabCtx();
  const [completedNotifyOpen, setCompletedNotifyOpen] = useState(false);
  const completedNotifyResolver = useRef<((value: boolean) => void) | null>(
    null,
  );

  const askCompletedNotify = () =>
    new Promise<boolean>((resolve) => {
      completedNotifyResolver.current = resolve;
      setCompletedNotifyOpen(true);
    });

  const handleCompletedNotifyClose = (confirmed: boolean) => {
    setCompletedNotifyOpen(false);
    completedNotifyResolver.current?.(confirmed);
    completedNotifyResolver.current = null;
  };

  const location = useLocation();

  const uploadTaskFiles = async (taskId: number, files: IFile[]) => {
    const uploadedIds: number | null[] = [];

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

  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
    clearErrors,
    getValues,
    setValue,
    watch,
  } = useForm<IForm>({
    defaultValues: getTaskFormValues(task),
    resolver: zodResolver(AddTaskSchema),
  });

  const watchIsArchived = watch("isArchived");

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

  const { isPending, onSubmit } = useAbortableCall(
    async (values: any, { signal }) => {
      if (!task) return;
      if (isAdmin) {
        toast.error(`دسترسی شما به این بخش محدود شده است`);
        return;
      }

      if (newFiles.length > 0) {
        await uploadTaskFiles(task.id, newFiles);
      }

      const dueDate = values.dueDate
        ? moment(
            `${values.dueDate.year}/${values.dueDate.month}/${values.dueDate.day}`,
            "jYYYY/jMM/jDD",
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
          reasonForReferral: values.reasonForReferral,
          isArchived: values.isArchived,
          isArchivedReason: values.isArchived
            ? values.isArchivedReason
            : undefined,
          taskCheckListItemIds: selectedChecklistIds,
        },
        { signal },
      );

      if (
        values.taskStatus === TaskStatus.Completed &&
        task.taskStatus !== TaskStatus.Completed &&
        task.code
      ) {
        const shouldNotify = await askCompletedNotify();
        if (shouldNotify) {
          try {
            await sendForCompletedTask(task.code, { signal });
          } catch (err) {
            console.error("SEND_FOR_COMPLETED_TASK_ERROR", err);
          }
        }
      }

      console.log("message", message, "data", data);
      return message;
    },
    (message) => {
      if (message) toast.success(message);
      const path = location.pathname;
      onCloseTab(path);
    },
  );

  const handleConfirmArchivedReason = (reason: string) => {
    setValue("isArchivedReason", reason);
    setIsShowArchivedCommentModal(false);
    toast.success("علت بایگانی ثبت شد");
  };

  // admin only: load the prioritization (scoring) options
  useEffect(() => {
    if (!isAdmin) return;

    let isMounted = true;
    (async () => {
      try {
        const { data } = await getTaskPrioritization();
        if (isMounted) setPrioritizationOptions(data ?? []);
      } catch (err) {
        console.log("ERROR_IN_GETTING_TASK_PRIORITIZATION", err);
      }
    })();

    return () => {
      isMounted = false;
    };
  }, [isAdmin]);

  const handleSavePrioritization = async () => {
    if (!task) return;
    if (selectedPrioritization === "") {
      toast.error("ابتدا امتیاز را انتخاب کنید");
      return;
    }

    setIsSavingPrioritization(true);
    try {
      const { message } = await updateTaskPriorization(
        task.id,
        selectedPrioritization,
      );
      toast.success(message || "امتیاز تسک ثبت شد");
    } catch (err) {
      console.log("ERROR_IN_UPDATING_TASK_PRIORITIZATION", err);
      // toast.error("ثبت امتیاز تسک با خطا مواجه شد");
    } finally {
      setIsSavingPrioritization(false);
    }
  };

  // server file default value init
  useEffect(() => {
    if (!task) return;
    const initialServerFiles =
      task.files
        ?.filter((f) => f.file)
        .map((f) => ({
          id: f.id,
          file: f.file,
          fileName: f.fileName,
          fileExtension: f.fileExtension,
        })) ?? [];
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setServerFiles(initialServerFiles);
    setNewFiles([]);
  }, [task]);

  // keep the form in sync with the latest task fetched from the server
  // (the detail view stays mounted in the layout tab cache)
  useEffect(() => {
    if (!task) return;

    reset(getTaskFormValues(task));
    clearErrors();
    setNewFiles([]);
  }, [task, reset, clearErrors]);

  useEffect(() => {
    if (watchIsArchived) {
      const currentReason = getValues("isArchivedReason");
      if (!currentReason || !currentReason.trim()) {
        setIsShowArchivedCommentModal(true);
      }
    } else {
      setIsShowArchivedCommentModal(false);
      setValue("isArchivedReason", "");
    }
  }, [watchIsArchived, setValue, getValues]);

  const handleCopyToClipboard = async () => {
    const values = getValues();

    let taskInfo = `تسک ${toPersianDigits(task?.code ?? 0)} : ${values.title ?? "-"}`;
    if (values.customers?.length) {
      taskInfo += `\n${values.customers?.length ? `مشتری: ${values.customers.map((c) => c.label).join(", ")}` : ""} `;
    }
    taskInfo += `\n نام محصول :  ${task?.taskBoardName}`;
    taskInfo += `\n سطح اولویت : ${PriorityLabel[values.priority]}`;
    taskInfo += `\n انجام دهنده : مهندس ${values.employee?.label ?? "-"}`;
    taskInfo += `\n لینک تسک: ${window.location.href}`;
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
        await deleteAttachedFile({
          taskId: task.id,
          fileId: file.id,
        });
        setServerFiles((prev) => prev.filter((f) => f.id !== file.id));
        toast.success("فایل از سرور حذف شد");
      } else {
        setNewFiles((prev) => prev.filter((f) => f.id !== file.id));
        toast.success("فایل حذف شد");
      }
    } catch (err) {
      console.error(err);
      toast.error("خطا در حذف فایل");
    }
  };

  const handleOpenFileDialog = () => {
    setOpenFileDialog(true);
  };

  const handleAddFiles = async () => {
    if (selectedFiles.length === 0) return;

    setIsFileUploading(true);

    for (const file of selectedFiles) {
      try {
        const base64String = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => {
            const result = reader.result as string;
            const rawBase64 = result.split(",")[1];
            resolve(rawBase64);
          };
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });

        const fileExtension = file.name.split(".").pop()?.toLowerCase() || "";

        const newFile: IFile = {
          id: Date.now() + Math.random(),
          fileName: file.name,
          file: base64String,
          fileExtension: `.${fileExtension}`,
        };

        setNewFiles((prev) => [...prev, newFile]);
        toast.success(`${file.name} با موفقیت اضافه شد`);
      } catch (error) {
        console.error("خطا در خواندن فایل:", error);
        toast.error(`خطا در بارگذاری ${file.name} `);
      }
    }

    setIsFileUploading(false);
    setSelectedFiles([]);
    setOpenFileDialog(false);
  };

  const handleConfirmEmployeeChange = () => {
    if (pendingEmployeeChange) {
      setValue("employee", pendingEmployeeChange.newEmployee);
      const reason = getValues("reasonForReferral");
      if (reason) {
        setShowCommentModal(false);
        setPendingEmployeeChange(null);
        toast.success("تغییر کارمند ثبت شد");
      }
      setShowCommentModal(false);
      // else {
      //   toast.error("لطفاً دلیل تغییر را وارد کنید");
      // }
    }
  };

  const handleConfirmChecklist = (selectedIds: number[]) => {
    setSelectedChecklistIds(selectedIds);
    setIsCheckListModalOpen(false);
    toast.success(`چک‌لیست با انتخاب ${selectedIds.length} آیتم ثبت شد`);
  };

  useEffect(() => {
    const currentStatus = watch("taskStatus");

    if (
      currentStatus === TaskStatus.Completed &&
      task?.taskStatus !== TaskStatus.Completed
    ) {
      setIsCheckListModalOpen(true);
    }
  }, [watch("taskStatus"), task?.taskStatus]);

  return (
    <div className="flex flex-col">
      <div
        className="cursor-pointer hover:text-blue-600 transition-colors flex gap-2 items-center mb-2"
        onClick={handleCopyToClipboard}
        title="کپی اطلاعات تسک"
      >
        <p className="text-sm">
          تسک شماره : {toPersianDigit(String(task?.code))}
        </p>
        {copied ? (
          <ICONS.Check className=" text-green-400" />
        ) : (
          <ICONS.Copy size={15} />
        )}
      </div>

      <form
        onSubmit={handleSubmit(onSubmit, onerror)}
        className="h-full space-y-3"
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

          {/* Employee */}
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
                  onChange={(newValue) => {
                    if (newValue?.value !== field.value?.value) {
                      setPendingEmployeeChange({
                        newEmployee: newValue,
                        oldEmployee: field.value,
                      });
                      setShowCommentModal(true);
                    }
                  }}
                />
              )}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-6 gap-5">
          {/* Status */}
          <div className="!space-y-1 w-full sm:col-span-2 lg:col-span-2 xl:col-span-2 2xl:col-span-2">
            <FormField
              control={control}
              name="taskStatus"
              errors={errors}
              renderField={(field) => (
                <div className="flex items-center gap-1.5 min-w-0 w-full">
                  <span className="text-sm font-semibold shrink-0">وضعیت:</span>
                  <Select
                    {...field}
                    disabled={isPending}
                    fullWidth
                    size="small"
                    required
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
                  </Select>
                </div>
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

          {/* TaskBoard */}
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

          {/* TaskLabels */}
          <div className="!space-y-1 w-full xl:max-w-2xs">
            <FormField
              control={control}
              name="taskLabels"
              errors={errors}
              renderField={(field) => (
                <AutocompleteMultipleUI
                  {...field}
                  value={field.value ?? undefined}
                  disabled={isPending}
                  fullWidth
                  label="برچسب"
                  placeholder="Front-End"
                  selectOption={taskLabelOptions}
                  onLoadMore={loadTaskLabelOptions}
                  // required
                />
              )}
            />
          </div>

          {/* Customer */}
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

        {/* Admin: task prioritization (scoring) */}
        {isAdmin && (
          <div className="border border-gray-300 rounded-sm p-3 space-y-2">
            <p className="font-semibold">امتیازدهی و رتبه‌بندی تسک</p>
            <p className="text-xs text-gray-500">
              با انتخاب هر گزینه، سختی و امتیاز این تسک برای محاسبه عملکرد ثبت
              می‌شود.
            </p>
            <div className="flex flex-wrap items-end gap-2">
              <div className="w-full max-w-2xs">
                <Select
                  value={selectedPrioritization}
                  onChange={(e) =>
                    setSelectedPrioritization(Number(e.target.value))
                  }
                  disabled={isSavingPrioritization}
                  fullWidth
                  size="small"
                  displayEmpty
                >
                  <MenuItem value="">
                    <span className="text-gray-400">انتخاب امتیاز</span>
                  </MenuItem>
                  {prioritizationOptions.map((o) => (
                    <MenuItem key={o.key} value={o.key}>
                      {o.label}
                    </MenuItem>
                  ))}
                </Select>
              </div>
              <ButtonUI
                onClick={handleSavePrioritization}
                variant="contained"
                className="bg-gray-600!"
                loading={isSavingPrioritization}
                disabled={
                  selectedPrioritization === "" || isSavingPrioritization
                }
              >
                ثبت امتیاز
              </ButtonUI>
            </div>
          </div>
        )}

        {/* Description */}
        <div className="space-y-2">
          <p className="font-semibold">توضیحات:</p>
          <div className="space-y-2 w-full mt-[-25px]">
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

        {/* Attachment */}
        <div className="flex flex-col justify-center items-start gap-3">
          <div className="space-y-1 flex items-center gap-2">
            <p className="font-semibold">پیوست:</p>
            <div className="flex items-center gap-2 flex-wrap">
              <TooltipUI
                title={isAdmin ? "ادمین نمیتواند فایلی را اضافه کن" : null}
              >
                <ButtonUI
                  variant="contained"
                  size="small"
                  className="bg-gray-600!"
                  onClick={() => {
                    if (isAdmin) return;
                    handleOpenFileDialog();
                  }}
                  disabled={isPending}
                >
                  انتخاب فایل
                </ButtonUI>
              </TooltipUI>

              {serverFiles.map((file) => (
                <FilePreview
                  key={`server - ${file.id} `}
                  file={{
                    id: file.id,
                    file: file.file,
                    fileName: file.fileName,
                    fileExtension: file.fileExtension,
                  }}
                  isServerFile={true}
                  onRemove={() => handleRemoveFile(file, true)}
                />
              ))}

              {newFiles.map((file) => (
                <FilePreview
                  key={`new- ${file.id} `}
                  file={{
                    id: file.id,
                    file: file.file,
                    fileName: file.fileName,
                    fileExtension: file.fileExtension,
                  }}
                  isServerFile={false}
                  onRemove={() => handleRemoveFile(file, false)}
                />
              ))}
            </div>
          </div>

          <div className="flex w-full gap-2">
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
                  />
                )}
              />
            </div>

            {/* isTest */}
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

              {/* Archived */}
              <FormField
                control={control}
                name="isArchived"
                errors={errors}
                renderField={(field) => (
                  <FormControlLabel
                    disabled={isPending}
                    label="بایگانی"
                    control={
                      <Checkbox
                        {...field}
                        checked={field.value}
                        size="small"
                        onChange={(_, c) => {
                          field.onChange(c);
                        }}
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

      {/* choose file dialog*/}
      <Dialog
        open={openFileDialog}
        onClose={() => setOpenFileDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle className="text-sm!">
          لطفا فایل خود را انتخاب کنید!
        </DialogTitle>
        <DialogContent>
          <input
            type="file"
            name="file"
            id="file"
            multiple
            onChange={(e) => {
              const files = Array.from(e.target.files || []);
              setSelectedFiles(files);
            }}
            className="hidden"
            accept="image/*,application/pdf,.doc,.docx,.xls,.xlsx,.txt"
          />
          <div className="w-full border p-0.5 rounded-sm">
            <div className=" h-7 cursor-pointer flex justify-center items-center rounded-sm bg-gray-600 text-white!">
              <label htmlFor="file" className="cursor-pointer">
                انتخاب فایل...
              </label>
            </div>
          </div>
          {selectedFiles.length > 0 && (
            <List>
              {selectedFiles.map((file, index) => (
                <ListItem key={index}>
                  <ListItemIcon>
                    <Image fontSize="small" />
                  </ListItemIcon>
                  <ListItemText
                    primary={file.name}
                    secondary={`${(file.size / 1024).toFixed(2)} KB`}
                  />
                  <ICONS.Close
                    fontSize="small"
                    className="cursor-pointer"
                    onClick={() =>
                      setSelectedFiles((prev) =>
                        prev.filter((_, i) => i !== index),
                      )
                    }
                  />
                </ListItem>
              ))}
            </List>
          )}
        </DialogContent>
        <DialogActions className="flex! justify-center! mt-10!">
          <Button
            onClick={handleAddFiles}
            variant="contained"
            disabled={selectedFiles.length === 0 || isFileUploading}
            className="bg-gray-600! text-white! w-28"
          >
            {isFileUploading ? "در حال بارگذاری..." : "افزودن فایل‌"}
          </Button>
          <Button
            onClick={() => setOpenFileDialog(false)}
            className="bg-red-500! text-white! w-28"
          >
            انصراف
          </Button>
        </DialogActions>
      </Dialog>

      {showCommentModal && (
        <ShowCommentModal
          isPending={isPending}
          setShowCommentModal={setShowCommentModal}
          setPendingEmployeeChange={setPendingEmployeeChange}
          showCommentModal={showCommentModal}
          pendingEmployeeChange={pendingEmployeeChange}
          control={control}
          setValue={setValue}
          handleConfirmEmployeeChange={handleConfirmEmployeeChange}
          errors={errors}
          handleSubmit={handleSubmit}
          onSubmit={onSubmit}
          onError={onerror}
        />
      )}

      {/* Archived Comment Modal */}
      {isShowArchivedCommentModal && (
        <ArchivedCommentModal
          open={isShowArchivedCommentModal}
          onClose={() => {
            const reason = getValues("isArchivedReason");
            if (!reason || !reason.trim()) {
              setValue("isArchived", false);
              toast.error("برای بایگانی باید علت را وارد کنید");
            }
            setIsShowArchivedCommentModal(false);
          }}
          onConfirm={handleConfirmArchivedReason}
          isPending={isPending}
        />
      )}

      {isCheckListModalOpen && (
        <CheckListModal
          onClose={() => {
            setValue("taskStatus", task?.taskStatus ?? TaskStatus.Pending);
            setIsCheckListModalOpen(false);
          }}
          task={task}
          onConfirm={handleConfirmChecklist}
        />
      )}

      <DialogUI
        open={completedNotifyOpen}
        onClose={() => handleCompletedNotifyClose(false)}
        title="اطلاع رسانی"
        maxWidth="xs"
        fullWidth
      >
        <div className="space-y-6">
          <p className="text-sm text-gray-700">اطلاع رسانی به گروه بله؟</p>
          <SubmitButtons
            submitButtonType="button"
            submitLabel="تایید"
            cancelLabel="لغو"
            onSubmit={() => handleCompletedNotifyClose(true)}
            onCancel={() => handleCompletedNotifyClose(false)}
            className="!justify-end !py-0 !size-auto"
          />
        </div>
      </DialogUI>
    </div>
  );
};

export default EditTaskForm;
