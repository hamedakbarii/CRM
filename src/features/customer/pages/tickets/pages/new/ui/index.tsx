import { useState, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AddTicketSchema, MAX_DESCRIPTION_LENGTH } from "../../../schema";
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
import { useAppSelector } from "@/app/store/hooks/useAppSelector";

interface IFileWithPreview {
  base64: string;
  name: string;
  path: string;
}

type IForm = z.infer<typeof AddTicketSchema>;

export default function AddTicketForm() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadedFiles, setUploadedFiles] = useState<IFileWithPreview[]>([]);

  const [supportContractOptions, setSupportContractOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);

  const { userInfo } = useAppSelector((s) => s.user);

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
        base64: base64.split(",")[1],
        name: file.name,
        path: file.name,
      });
    }

    const updatedFiles = [...uploadedFiles, ...newFiles];
    setUploadedFiles(updatedFiles);
    setValue("files", updatedFiles);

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
    signal?: AbortSignal,
  ) => {
    const { data } = await getSupportContractSelectList(
      {
        CustomerId: userInfo?.customerId || 0,
        Q: params.searchedValue,
        PageNumber: params.PageNumber,
        PageSize: params.PageSize,
      },
      { signal },
    );
    if (!data) return;
    const newOptions = data.list.map((d) => ({
      label: d.contractName,
      value: d.contractSupportId,
    }));
    setSupportContractOptions((prev) =>
      params.PageNumber === 1 ? [...newOptions] : [...prev, ...newOptions],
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

      const { data } = await createTicket(
        {
          title: values.title,
          description: values.description,
          contractSupportId: values.contractSupport.value,
          file: files as unknown as Parameters<typeof createTicket>[0]["file"],
        },
        { signal },
      );
      return data;
    },
    (data) => {
      if (data) toast.success(data);
      // getTicketsList({});
      setUploadedFiles([]);
      setValue("files", []);
      reset();
    },
    (error) => console.error("ERROR_IN_ADDING_TICKET_FORM", error),
  );

  return (
    <div
      dir="rtl"
      className="w-full min-h-screen bg-gray-50 p-4 pb-24 overflow-y-auto"
    >
      <div className="w-full">
        {/* Header */}
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-gray-800">تیکت جدید</h2>
          <p className="mt-1 text-sm text-gray-500">
            اطلاعات درخواست خود را وارد کنید.
          </p>
        </div>

        {/* Form Container */}
        <div className="w-full rounded-lg border border-gray-200 bg-white p-5 md:p-7">
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col gap-7"
          >
            {/* Basic Information */}
            <div className="space-y-5">
              <div className="border-b border-gray-100 pb-3">
                <h3 className="text-sm font-semibold text-gray-700">
                  اطلاعات اصلی
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Title */}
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

                {/* Contract Support */}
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
              </div>
            </div>

            {/* Description */}
            <div className="space-y-4">
              <div className="border-b border-gray-100 pb-3">
                <h3 className="text-sm font-semibold text-gray-700">
                  توضیحات درخواست
                </h3>
              </div>

              <FormField
                control={control}
                name="description"
                errors={errors}
                renderField={(field) => (
                  <div className="relative pb-5">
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

                    <p className="absolute bottom-0 left-1 cursor-default bg-white px-1 text-xs text-gray-500">
                      {`${(field.value || "").length.toLocaleString(
                        "fa-IR",
                      )} / ${MAX_DESCRIPTION_LENGTH.toLocaleString("fa-IR")}`}
                    </p>
                  </div>
                )}
              />
            </div>

            {/* Attachments */}
            <div className="space-y-4">
              <div className="border-b border-gray-100 pb-3">
                <h3 className="text-sm font-semibold text-gray-700">
                  فایل‌های پیوست
                </h3>
              </div>

              <FormField
                control={control}
                name="files"
                errors={errors}
                renderField={() => (
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center gap-3 flex-wrap">
                      <input
                        ref={fileInputRef}
                        type="file"
                        multiple
                        accept="image/*,.pdf,.doc,.docx"
                        onChange={handleFileChange}
                        className="hidden"
                        id="file-upload"
                        disabled={isPending}
                      />

                      <label
                        className="cursor-pointer inline-flex items-center gap-2 rounded-md text-xs font-semibold text-gray-50 py-2.5 px-4 bg-gray-600 hover:bg-gray-600/60 transition-colors duration-300"
                        htmlFor="file-upload"
                      >
                        <span>انتخاب فایل</span>
                      </label>

                      <span className="text-xs text-gray-500">
                        فرمت‌های مجاز: تصویر، PDF و Word
                      </span>
                    </div>

                    {uploadedFiles.length > 0 && (
                      <div className="mt-2 space-y-2">
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-sm font-medium text-gray-700">
                            فایل‌های انتخاب شده
                          </span>
                          <span className="text-xs text-gray-500">
                            {uploadedFiles.length.toLocaleString("fa-IR")} فایل
                          </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {uploadedFiles.map((file, index) => (
                            <div
                              key={index}
                              className="flex items-center justify-between gap-2 bg-gray-50 p-3 rounded-md border border-gray-200"
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <span className="text-gray-500">📄</span>
                                <span className="text-sm text-gray-700 truncate">
                                  {file.name}
                                </span>
                              </div>

                              <button
                                type="button"
                                disabled={isPending}
                                onClick={() => removeFile(index)}
                                className="text-red-500 hover:text-red-700 shrink-0"
                              >
                                <ICONS.Remove size={17} />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              />
            </div>

            {/* Submit Button */}
            <div className="flex justify-center items-center border-t border-gray-100 pt-5">
              <ButtonUI
                type="submit"
                disabled={isPending}
                className="!bg-gray-700"
              >
                {isPending ? (
                  <span className="text-white">درحال ثبت</span>
                ) : (
                  "ثبت"
                )}
              </ButtonUI>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
