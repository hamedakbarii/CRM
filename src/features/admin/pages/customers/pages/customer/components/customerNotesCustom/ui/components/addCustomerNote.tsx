import { useState } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { createCustomerNote } from "../../services";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import {
  getCustomersSelectList,
  getEmployeeSelectList,
} from "@/shared/services";
import fileHelper from "@/shared/lib/helper/fileHelper";

import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import toast from "@/shared/ui/toast";
import { DialogUI } from "@/shared/ui/dialogUI";
import { FormField } from "@/shared/ui/formField";
import { TextAreaUI } from "@/shared/ui/textAreaUI";
import { AutocompleteUI } from "@/shared/ui/autoCompleteUI";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { PopoverCol } from "@/shared/ui/popoverCol";

import { useCustomerNotesCtx } from "../context/hooks";

import { AddCustomerNoteSchema, MAX_CONTENT_LENGTH } from "../../schema";
import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";
import { ICustomFile, ILoadMoreParams } from "@/shared/constants/types";
import { FolderFileTypes } from "@/shared/constants/enums/folderFileTypes";
import { ICONS } from "@/shared/constants/icons";

interface AddCustomerNoteProps {
  onClose: () => void;
}

type IForm = z.infer<typeof AddCustomerNoteSchema>;

export const AddCustomerNote = ({ onClose }: AddCustomerNoteProps) => {
  const { userInfo } = useAppSelector((s) => s.user);
  const {
    states: { employeeId, customerInfo },
    handlers: { getCustomerNotesList },
  } = useCustomerNotesCtx();
  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
  } = useForm<IForm>({
    defaultValues: {
      customer: {
        label: customerInfo?.name ?? "",
        value: customerInfo?.id ?? 0,
      },
      employee:
        employeeId && userInfo
          ? {
              label: userInfo.name,
              value: employeeId,
            }
          : undefined,
      content: "",
    },
    resolver: zodResolver(AddCustomerNoteSchema),
  });

  const [customerOptions, setCustomerOptions] = useState<
    IAutoCompleteUIOptions<string, number, never, string | null>[]
  >([]);
  const [employeeOptions, setEmployeeOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);

  const loadCustomerOptions = async (
    params: ILoadMoreParams,
    signal?: AbortSignal,
  ) => {
    if (customerInfo) return;

    const { data } = await getCustomersSelectList(
      {
        Q: params.searchedValue,
        PageNumber: params.PageNumber,
        PageSize: params.PageSize,
      },
      { signal },
    );
    if (!data) return;

    const newOptions = data.list.map((d) => ({
      label: d.name,
      value: d.id,
      picture: d.picture?.startsWith("/") ? d.picture : null,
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

    const newOptions = data.list.map((d) => ({
      label: d.employeeName,
      value: d.employeeId,
    }));

    setEmployeeOptions((prev) =>
      params.PageNumber === 1 ? [...newOptions] : [...prev, ...newOptions],
    );

    return data;
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const { isPending, onSubmit } = useAbortableCall(
    async (values: IForm, { signal }) => {
      const { message } = await createCustomerNote(
        {
          employeeId: values.employee.value,
          customerId: values.customer.value,
          content: values.content,
          file: values.files
            ? values.files.map((f) => ({
                picture: f.file,
                pictureExtension: f.fileExtension,
                type: FolderFileTypes.CustomerNote,
              }))
            : undefined,
        },
        {
          signal,
        },
      );

      return message;
    },
    (message) => {
      if (message) toast.success(message);

      getCustomerNotesList({});
      handleClose();
    },
    (error) => console.error("ERROR_IN_ADDING_CUSTOMER_FORM", error),
  );

  return (
    <DialogUI
      open
      title="افزودن یادداشت"
      onClose={handleClose}
      contentClassName="!pb-14 !pt-4"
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
            renderField={(field) => (
              <div className="flex flex-wrap items-center gap-2">
                {field.value?.map((file) => (
                  <div
                    key={file.id}
                    className="p-2 bg-gray-500 text-gray-100 text-xs rounded-sm flex flex-wrap items-center gap-2"
                  >
                    <PopoverCol
                      title={file.fileName}
                      className="w-fit"
                      maxLengthValue={30}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!field.value) return;

                        const newFiles = [...field.value].filter(
                          (f) => f.id !== file.id,
                        );

                        if (newFiles.length === 0) return field.onChange(null);
                        field.onChange(newFiles);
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

                      const result: ICustomFile = {
                        name: acceptedFile.name,
                        type: acceptedFile.type,
                        preview: URL.createObjectURL(acceptedFile),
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
