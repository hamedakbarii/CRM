import { useState } from "react";
import { z } from "zod";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { editCustomerNote } from "@/shared/modules/customerNotes/services";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import {
  getCustomersSelectList,
  getEmployeeSelectList,
} from "@/shared/services";
import fileHelper from "@/shared/lib/helper/fileHelper";
import toast from "@/shared/ui/toast";
import { DialogUI } from "@/shared/ui/dialogUI";
import { FormField } from "@/shared/ui/formField";
import { AutocompleteUI } from "@/shared/ui/autoCompleteUI";
import { TextAreaUI } from "@/shared/ui/textAreaUI";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { PopoverCol } from "@/shared/ui/popoverCol";
import { useCustomerNotesCtx } from "../context/hooks";
import {
  AddCustomerNoteSchema,
  MAX_CONTENT_LENGTH,
} from "@/shared/modules/customerNotes/schema";
import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";
import { IFile, ILoadMoreParams } from "@/shared/constants/types";
import { ICONS } from "@/shared/constants/icons";

interface EditCustomerNoteProps {
  onClose: () => void;
}

const BASE_URL =
  import.meta.env.VITE_REACT_APP_API_BASE_URL?.replace(/\/api\/?$/, "") ?? "";

// ✅ تابع کمکی برای گرفتن پسوند فایل
const getFileExtension = (file: string | undefined | null): string => {
  if (!file) return "";
  const lastDotIndex = file.lastIndexOf(".");
  return lastDotIndex !== -1 ? file.substring(lastDotIndex) : "";
};

type IForm = z.infer<typeof AddCustomerNoteSchema>;

export const EditCustomerNote = ({ onClose }: EditCustomerNoteProps) => {
  const {
    states: { customerNote, customerInfo, selectedCustomerNote },
    handlers: { getCustomerNotesList },
  } = useCustomerNotesCtx();

  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
  } = useForm<IForm>({
    defaultValues: {
      customer:
        customerNote && selectedCustomerNote
          ? {
              label: selectedCustomerNote.customerFullName,
              value: customerNote.customerId,
            }
          : undefined,
      employee:
        customerNote && selectedCustomerNote
          ? {
              label: selectedCustomerNote.employeeFullName,
              value: customerNote.employeeId,
            }
          : undefined,
      content: customerNote?.content ?? "",
      files: [], // ✅ آرایه خالی به عنوان پیش‌فرض
    },
    resolver: zodResolver(AddCustomerNoteSchema),
  });

  // ✅ useFieldArray برای مدیریت فایل‌ها
  const { fields, append, remove, replace } = useFieldArray({
    control,
    name: "files",
    // key: "id", // کلید یکتا برای هر آیتم
  });

  // ✅ مقداردهدی اولیه فایل‌ها از customerNote
  useState(() => {
    if (customerNote?.files && customerNote.files.length > 0) {
      const initialFiles = customerNote.files.map((f, index) => ({
        id: index,
        file: f.file ?? "",
        fileName: f.fileName ?? "unknown",
        fileExtension: getFileExtension(f.file),
      }));
      replace(initialFiles);
    }
  });

  const [customerOptions, setCustomOptions] = useState<
    IAutoCompleteUIOptions<string, number, never, string | null>[]
  >([]);

  const [employeeOptions, setEmployeeOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);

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
    const newOptions = data.list.map((d) => ({
      label: d.name,
      value: d.id,
      picture: d.picture?.startsWith("/") ? d.picture : null,
    }));
    setCustomOptions((prev) =>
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
    const newOptions = data.list.map((d) => ({
      label: d.employeeName,
      value: d.employeeId,
    }));
    setEmployeeOptions((prev) =>
      params.PageNumber === 1 ? [...newOptions] : [...prev, ...newOptions]
    );
    return data;
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const { isPending, onSubmit } = useAbortableCall(
    async (values: IForm, { signal }) => {
      if (!customerNote) return;

      // ✅ استفاده از values.files به جای customerNote.files
      const filesToSend = values.files?.length
        ? values.files
            .filter((f) => f.file) // فیلتر فایل‌های خالی
            .map((f) => ({
              file: f.file,
              fileExtension: f.fileExtension,
              fileName : f.fileName
            }))
        : undefined;

      const { message } = await editCustomerNote(
        {
          id: customerNote.id,
          employeeId: values.employee.value,
          customerId: values.customer.value,
          content: values.content,
          files: filesToSend,
        },
        {
          signal,
        }
      );

      return message;
    },
    (message) => {
      if (message) toast.success(message);
      getCustomerNotesList({});
      handleClose();
    },
    (error) => console.error("ERROR_IN_ADDING_CUSTOMER_FORM", error)
  );

  return (
    <DialogUI
      open
      title={`ویرایش یادداشت ${selectedCustomerNote?.customerFullName}`}
      onClose={handleClose}
      contentClassName="!pb-12 !pt-4"
      maxWidth="md"
    >
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="grid grid-cols-1 sm:grid-cols-2 gap-3"
      >
        <div className="!space-y-1">
          <FormField
            control={control}
            name="customer"
            errors={errors}
            renderField={(field) => (
              <AutocompleteUI
                {...field}
                disabled={isPending || Boolean(customerInfo)}
                label="مشتری"
                selectOption={customerOptions}
                onLoadMore={loadCustomerOptions}
              />
            )}
          />
        </div>
        <div className="!space-y-1">
          <FormField
            control={control}
            name="employee"
            errors={errors}
            renderField={(field) => (
              <AutocompleteUI
                {...field}
                disabled={isPending}
                label="کارمند"
                selectOption={employeeOptions}
                onLoadMore={loadEmployeeOptions}
              />
            )}
          />
        </div>
        <div className="space-y-1 flex items-center gap-2 sm:col-span-2">
          <p className="font-semibold">پیوست:</p>
          <FormField
            control={control}
            name="files"
            errors={errors}
            renderField={() => (
              <div className="flex flex-wrap items-center gap-2">
                {/* ✅ استفاده از fields به جای field.value */}
                {fields.map((file, index) => (
                  <div
                    key={file.id}
                    className="p-2 bg-gray-500 text-gray-100 text-xs rounded-sm flex flex-wrap items-center gap-2"
                  >
                    {/* ✅ اضافه کردن بررسی برای file.file */}
                    {file.file?.startsWith("/") ? (
                      <a href={BASE_URL + file.file} target="_blank">
                        <PopoverCol
                          title={file.fileName}
                          className="w-fit"
                          maxLengthValue={30}
                        />
                      </a>
                    ) : (
                      <PopoverCol
                        title={file.fileName}
                        className="w-fit"
                        maxLengthValue={30}
                      />
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        // ✅ استفاده از remove برای حذف
                        remove(index);
                      }}
                      className="hover:text-rose-400 cursor-pointer"
                    >
                      <ICONS.Close className="size-4" />
                    </button>
                  </div>
                ))}
                <div>
                  <input
                    type="file"
                    name="file-input"
                    id="file-input"
                    className="w-[0.1px] h-[0.1px] opacity-0 overflow-hidden absolute z-[-1]"
                    onChange={async (e) => {
                      const acceptedFile = e.target.files?.[0];
                      if (!acceptedFile) return;

                      const base64 = (
                        (await fileHelper().toBase64(acceptedFile)) as string
                      )
                        .replace("data:image/jpeg;base64,", "")
                        .replace("data:image/png;base64,", "")
                        .replace("data:application/pdf;base64,", "");

                      const result: IFile = {
                        name: acceptedFile.name,
                        type: acceptedFile.type,
                        base64,
                        path: acceptedFile.name,
                      };

                      // ✅ استفاده از append برای افزودن
                      append({
                        id: Date.now(),
                        fileName: result.name,
                        file: result.base64,
                        fileExtension: `.${(
                          result.path.split(".").pop() || "png"
                        ).toLowerCase()}`,
                      });

                      e.target.value = "";
                    }}
                  />
                  <label
                    className="cursor-pointer inline-flex items-center rounded-md text-xs font-semibold text-gray-50 py-2 px-3 bg-gray-600 hover:bg-gray-600/60 transition-colors duration-300"
                    htmlFor="file-input"
                  >
                    <span>انتخاب فایل</span>
                  </label>
                </div>
              </div>
            )}
          />
        </div>
        <div className="!space-y-1 sm:col-span-2">
          <FormField
            control={control}
            name="content"
            errors={errors}
            renderField={(field) => (
              <TextAreaUI
                {...field}
                disabled={isPending}
                fullWidth
                label="متن"
                multiline
                minRows={8}
                maxContextLength={MAX_CONTENT_LENGTH}
                required
              />
            )}
          />
        </div>
        <div className="absolute right-1/2 translate-x-1/2 bottom-0 flex items-center justify-center gap-2 sm:col-span-2">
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