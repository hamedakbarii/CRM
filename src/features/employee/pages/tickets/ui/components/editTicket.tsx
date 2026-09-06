import { useEffect, useState } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { editTicket } from "../../services";
import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { getSupportContractSelectList } from "@/shared/services";

import toast from "@/shared/ui/toast";
import { DialogUI } from "@/shared/ui/dialogUI";
import { FormField } from "@/shared/ui/formField";
import { AutocompleteUI } from "@/shared/ui/autoCompleteUI";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { FileUploadUI } from "@/shared/ui/fileUploadUI";

import { useTicketsCtx } from "../context/hooks";

import { AddTicketSchema, MAX_DESCRIPTION_LENGTH } from "../../schema";
import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";
import { ICustomFile, ILoadMoreParams } from "@/shared/constants/types";
import { FolderFileTypes } from "@/shared/constants/enums/folderFileTypes";
import { ICONS } from "@/shared/constants/icons";

interface EditTicketProps {
  onClose: () => void;
}

type IForm = z.infer<typeof AddTicketSchema>;

export const EditTicket = ({ onClose }: EditTicketProps) => {
  const { userInfo } = useAppSelector((s) => s.user);
  const {
    states: { ticket },
    handlers: { getTicketsList },
  } = useTicketsCtx();

  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
  } = useForm<IForm>({
    defaultValues: {
      contractSupport: {
        label: ticket?.title ?? "",
        value: ticket?.id ?? 0,
      },
      title: ticket?.title ?? "",
      description: ticket?.description ?? "",
      files: [] as ICustomFile[],
    },
    resolver: zodResolver(AddTicketSchema),
  });

  // useEffect برای پر کردن فرم با اطلاعات تیکت وقتی کامپوننت مونت شد
  useEffect(() => {
    if (ticket) {
      reset({
        contractSupport: {
          label: ticket.title ?? "",
          value: ticket.id ?? 0,
        },
        title: ticket.title ?? "",
        description: ticket.description ?? "",
        // تنظیم فایل‌ها بر اساس ticket.file
        files: ticket.file
          ? typeof ticket.file === "string"
            ? [
                {
                  path: ticket.file,
                  name: "File",
                  base64: "",
                  type: "image/png",
                },
              ]
            : (ticket.file as any).map((f: any) => ({
                ...f,
                type: f.type || "png",
              }))
          : null,
      });
    }
  }, [ticket, reset]);

  const [supportContractOptions, setSupportContractOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);

  const loadSupportContractOptions = async (
    params: ILoadMoreParams,
    signal?: AbortSignal,
  ) => {
    if (!userInfo?.customerId) return;

    const { data } = await getSupportContractSelectList(
      {
        CustomerId: userInfo.customerId,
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

  const handleClose = () => {
    reset();
    onClose();
  };

  const { isPending, onSubmit } = useAbortableCall(
    async (values: IForm, { signal }) => {
      if (!userInfo?.employeeId || !ticket) return;
      let picture: string | undefined;
      let pictureExtension: string | undefined;

      const file =
        values.files && values.files.length > 0 ? values.files[0] : undefined;

      if (file && typeof file !== "string") {
        picture = file.base64;
        pictureExtension = `.${(
          file.path.split(".").pop() || "png"
        ).toLocaleLowerCase()}`;
      }
      const { message } = await editTicket(
        {
          id: ticket.id,
          title: values.title,
          description: values.description,
          contractSupportId: values.contractSupport.value,
          file:
            file && picture && pictureExtension
              ? [
                  {
                    picture,
                    pictureExtension,
                    type: FolderFileTypes.Ticket,
                  },
                ]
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
      getTicketsList({});
      handleClose();
    },
    (error) => console.error("ERROR_IN_ADDING_CUSTOMER_FORM", error),
  );

  return (
    <DialogUI
      open
      title={`ویرایش تیکت ${ticket?.title}`}
      onClose={handleClose}
      contentClassName="!pb-12 !pt-4"
    >
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="grid grid-cols-1 sm:grid-cols-2 gap-3"
      >
        <div className="space-y-1! w-full sm:col-span-2">
          <FormField
            control={control}
            name="files"
            errors={errors}
            renderField={(field) => (
              <div className="border border-gray-200 rounded-sm space-y-3">
                <p className="text-gray-700 text-center mt-1 mb-2">
                  الصاق فایل
                </p>
                <FileUploadUI
                  {...field}
                  disabled={isPending}
                  className="size-36 min-h-fit rounded-full"
                  imageClassName="size-[150px]"
                  // fileWrapperClassName="mx-auto w-fit"
                  inputLabel={<ICONS.Image />}
                  // value={field.value?.map((file) => ({
                  //   ...file,
                  //   type: file.path.split(".").pop()?.toLowerCase() || "png",
                  // }))}
                  value={
                    field.value?.map((file) => ({
                      ...file,
                      type: file.path.split(".").pop()?.toLowerCase() || "png",
                    })) || []
                  }
                />
              </div>
            )}
          />
        </div>
        <div className="space-y-1!">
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

        <div className="space-y-1!">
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

        <div className="space-y-1! sm:col-span-2">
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
                  minRows={5}
                  value={field.value || ""}
                  onChange={(v) => {
                    if (v.length <= MAX_DESCRIPTION_LENGTH)
                      return field.onChange(v);

                    return field.onChange(v.slice(0, MAX_DESCRIPTION_LENGTH));
                  }}
                />
                <p className="absolute -bottom-2 left-1.5 cursor-default bg-white shadow-sm px-2 py-1 border border-gray-300 rounded-sm text-xs">
                  {`${MAX_DESCRIPTION_LENGTH.toLocaleString("fa-IR")} / ${(
                    field.value || ""
                  ).length.toLocaleString("fa-IR")}`}
                </p>
              </div>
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
