import { useState } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { editCustomerNote } from "../../services";
import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { getCustomersSelectList } from "@/shared/services";

import toast from "@/shared/ui/toast";
import { DialogUI } from "@/shared/ui/dialogUI";
import { FormField } from "@/shared/ui/formField";
import { AutocompleteCustom } from "@/shared/ui/autoCompleteUI";
import { TextAreaUI } from "@/shared/ui/textAreaUI";
import { SubmitButtons } from "@/shared/ui/submitButtons";

import { useCustomerNotesCtx } from "../context/hooks";

import { AddCustomerNoteSchema, MAX_CONTENT_LENGTH } from "../../schema";
import { ICustomAutoCompleteOptions } from "@/shared/ui/autoCompleteUI";
import { ILoadMoreParams } from "@/shared/constants/types";

interface EditCustomerNoteProps {
  onClose: () => void;
}

type IForm = z.infer<typeof AddCustomerNoteSchema>;

export const EditCustomerNote = ({ onClose }: EditCustomerNoteProps) => {
  const { userInfo } = useAppSelector((s) => s.user);
  const {
    states: { customerNote, selectedCustomerNote },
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
        label: selectedCustomerNote?.customerFullName ?? "",
        value: customerNote?.customerId ?? 0,
      },
      content: customerNote?.content ?? "",
    },
    resolver: zodResolver(AddCustomerNoteSchema),
  });

  const [customerOptions, setCustomOptions] = useState<
    ICustomAutoCompleteOptions<string, number, never, string | null>[]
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
  const handleClose = () => {
    reset();
    onClose();
  };

  const { isPending, onSubmit } = useAbortableCall(
    async (values: IForm, { signal }) => {
      if (!userInfo?.employeeId || !customerNote) return;

      const { message } = await editCustomerNote(
        {
          id: customerNote.id,
          employeeId: userInfo.employeeId,
          customerId: values.customer.value,
          content: values.content,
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
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
        <div className="!space-y-1">
          <FormField
            control={control}
            name="customer"
            errors={errors}
            renderField={(field) => (
              <AutocompleteCustom
                {...field}
                disabled={isPending}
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
            name="content"
            errors={errors}
            renderField={(field) => (
              <TextAreaUI
                {...field}
                disabled={isPending}
                fullWidth
                label="متن"
                multiline
                minRows={5}
                maxContextLength={MAX_CONTENT_LENGTH}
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
