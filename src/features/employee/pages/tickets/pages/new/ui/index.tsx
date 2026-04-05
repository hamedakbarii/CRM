import { useState, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AddTicketSchema, MAX_DESCRIPTION_LENGTH } from "../../../schema";
import { useTicketsCtx } from "../../../ui/context/hooks";
import { createTicket } from "../../../services";
import { getSupportContractSelectList } from "@/shared/services";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import toast from "@/shared/ui/toast";
import { FormField } from "@/shared/ui/formField";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { ButtonUI } from "@/shared/ui/buttonUI";
import {
  AutocompleteUI,
  IAutoCompleteUIOptions,
} from "@/shared/ui/autoCompleteUI";
import { ILoadMoreParams } from "@/shared/constants/types";
import { ICONS } from "@/shared/constants/icons";

interface IFileWithPreview {
  base64: string;
  name: string;
  path: string;
}

type IForm = z.infer<typeof AddTicketSchema>;

export default function AddTicketForm() {
  const {
    handlers: { getTicketsList },
  } = useTicketsCtx();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadedFiles, setUploadedFiles] = useState<IFileWithPreview[]>([]);

  const [supportContractOptions, setSupportContractOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);

  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
    setValue,
  } = useForm<IForm>({
    defaultValues: {
      title: "",
      description: "",
      contractSupport: { label: "", value: 0 },
      files: [],
    },
    resolver: zodResolver(AddTicketSchema),
  });

  const convertFileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const newFiles: IFileWithPreview[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const base64 = await convertFileToBase64(file);

      newFiles.push({
        base64: base64.split(",")[1], // حذف data:image/...;base64,
        name: file.name,
        path: file.name,
      });
    }

    const updatedFiles = [...uploadedFiles, ...newFiles];
    setUploadedFiles(updatedFiles);
    setValue("files", updatedFiles); // ✅ آپدیت فرم

    // ریست کردن input برای انتخاب مجدد فایل
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const removeFile = (index: number) => {
    const updatedFiles = uploadedFiles.filter((_, i) => i !== index);
    setUploadedFiles(updatedFiles);
    setValue("files", updatedFiles);
  };

  const loadSupportContractOptions = async (
    params: ILoadMoreParams,
    signal?: AbortSignal
  ) => {
    const { data } = await getSupportContractSelectList(
      {
        Q: params.searchedValue,
        PageNumber: params.PageNumber,
        PageSize: params.PageSize,
      },
      { signal }
    );
    if (!data) return;
    const newOptions = data.list.map((d) => ({
      label: d.contractName,
      value: d.contractSupportId,
    }));
    setSupportContractOptions((prev) =>
      params.PageNumber === 1 ? [...newOptions] : [...prev, ...newOptions]
    );
    return data;
  };

  const { isPending, onSubmit } = useAbortableCall(
    async (values: IForm, { signal }) => {
      const files = (values.files || []).map((file) => ({
        file: file.base64,
        fileName: file.name,
        fileExtension: file.name.split(".").pop()?.toLowerCase() || "png",
      }));

      const { message } = await createTicket(
        {
          title: values.title,
          description: values.description,
          contractSupportId: values.contractSupport.value,
          file: files as unknown as Parameters<typeof createTicket>[0]["file"],
        },
        { signal }
      );
      return message;
    },
    (message) => {
      if (message) toast.success(message);
      getTicketsList({});
      setUploadedFiles([]);
      setValue("files", []);
      reset();
    },
    (error) => console.error("ERROR_IN_ADDING_TICKET_FORM", error)
  );

  return (
    <div className="p-4">
      <h2>تیکت جدید</h2>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col gap-4 mt-10"
      >
        {/* Title Field */}
        <div className="space-y-1">
          <FormField
            control={control}
            name="title"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI
                {...field}
                disabled={isPending}
                fullWidth
                label="عنوان"
              />
            )}
          />
        </div>

        {/* Contract Support Field */}
        <div className="space-y-1">
          <FormField
            control={control}
            name="contractSupport"
            errors={errors}
            renderField={(field) => (
              <AutocompleteUI
                {...field}
                disabled={isPending}
                label="قرارداد پشتیبانی"
                selectOption={supportContractOptions}
                onLoadMore={loadSupportContractOptions}
              />
            )}
          />
        </div>

        {/* Description Field */}
        <div className="space-y-1 sm:col-span-2">
          <FormField
            control={control}
            name="description"
            errors={errors}
            renderField={(field) => (
              <div className="relative">
                <TextFieldUI
                  {...field}
                  disabled={isPending}
                  fullWidth
                  label="توضیحات"
                  multiline
                  minRows={10}
                  value={field.value || ""}
                  onChange={(value) => {
                    if (value.length <= MAX_DESCRIPTION_LENGTH) {
                      field.onChange(value);
                    }
                  }}
                />
                <p className="absolute -bottom-5 left-1 cursor-default bg-white px-1 text-xs text-gray-500">
                  {`${(field.value || "").length.toLocaleString(
                    "fa-IR"
                  )} / ${MAX_DESCRIPTION_LENGTH.toLocaleString("fa-IR")}`}
                </p>
              </div>
            )}
          />
        </div>

        <div className="!space-y-1 w-full sm:col-span-2">
          <FormField
            control={control}
            name="files"
            errors={errors}
            renderField={() => (
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <span >پیوست:</span>
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept="image/*,.pdf,.doc,.docx"
                    onChange={handleFileChange}
                    className="hidden"
                    id="file-upload"
                  />
                  <label
                    className="cursor-pointer inline-flex items-center rounded-md text-xs font-semibold text-gray-50 py-2 px-3 bg-gray-600 hover:bg-gray-600/60 transition-colors duration-300"
                    htmlFor="file-upload"
                  >
                    <span>انتخاب فایل</span>
                  </label>
                  <span className="text-sm text-gray-500">
                    ({uploadedFiles.length} فایل انتخاب شده)
                  </span>
                </div>

                {uploadedFiles.length > 0 && (
                  <div className="mt-3 space-y-2">
                    {uploadedFiles.map((file, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between bg-gray-50 p-2 rounded border"
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-gray-700">
                            📄 {file.name}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFile(index)}
                          className="text-red-500 hover:text-red-700 text-sm"
                        >
                          <ICONS.Remove size={17} className="cursor-pointer" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          />
        </div>

        {/* Submit Button */}
        <div className="flex justify-center items-end absolute bottom-5 left-1/2 -translate-x-1/2">
          <ButtonUI
            type="submit"
            disabled={isPending}
            className="!text-base !px-8 !py-2 !bg-gray-700"
          >
            {isPending ? "در حال ثبت..." : "ثبت"}
          </ButtonUI>
        </div>
      </form>
    </div>
  );
}