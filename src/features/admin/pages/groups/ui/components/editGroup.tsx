import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";

import { getUsersSelectList } from "@/shared/services";
import { editGroup } from "../../services";

import toast from "@/shared/ui/toast";
import { DialogUI } from "@/shared/ui/dialogUI";
import { FormField } from "@/shared/ui/formField";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { TextAreaUI } from "@/shared/ui/textAreaUI";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { AutocompleteMultipleUI } from "@/shared/ui/autocompleteMultipleUI";

import { useGroupsCtx } from "../context/hooks";

import { AddGroupSchema, MAX_CONTENT_LENGTH } from "../../schema";
import { ILoadMoreParams } from "@/shared/constants/types";
import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";

interface EditGroupProps {
  onClose: () => void;
}

type IForm = z.infer<typeof AddGroupSchema>;

export const EditGroup = ({ onClose }: EditGroupProps) => {
  const {
    states: { group },
    handlers: { getGroupsList },
  } = useGroupsCtx();
  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
  } = useForm<IForm>({
    defaultValues: {
      name: group?.name ?? "",
      description: group?.description ?? "",
      users:
        group?.users?.map((u) => ({
          label: u.name,
          value: u.id,
        })) ?? [],
    },
    resolver: zodResolver(AddGroupSchema),
  });

  const [userOptions, setUserOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);

  const loadUserOptions = async (
    params: ILoadMoreParams,
    signal?: AbortSignal
  ) => {
    const { data } = await getUsersSelectList(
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

    setUserOptions((prev) =>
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
      if (!group) return null;

      const { message } = await editGroup(
        {
          id: group.id,
          name: values.name,
          description: values.description,
          userIds: values.users
            ? values.users.length > 0
              ? values.users?.map((o) => o.value)
              : undefined
            : undefined,
        },
        {
          signal,
        }
      );

      return message;
    },
    (message) => {
      if (message) toast.success(message);

      getGroupsList({});
      handleClose();
    },
    (error) => console.error("ERROR_IN_EDITING_Group_FORM", error)
  );

  return (
    <DialogUI
      open
      title={`ویرایش گروه ${group?.name}`}
      onClose={handleClose}
      contentClassName="!pb-12 !pt-4"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
        <div className="!space-y-1">
          <FormField
            control={control}
            name="name"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI
                {...field}
                disabled={isPending}
                label="عنوان"
                required
              />
            )}
          />
        </div>
        <div className="!space-y-1">
          <FormField
            control={control}
            name="users"
            errors={errors}
            renderField={(field) => (
              <AutocompleteMultipleUI
                {...field}
                disabled={isPending}
                label="کاربران"
                selectOption={userOptions}
                limitTags={3}
                onLoadMore={loadUserOptions}
              />
            )}
          />
        </div>
        <div className="!space-y-1">
          <FormField
            control={control}
            name="description"
            errors={errors}
            renderField={(field) => (
              <TextAreaUI
                {...field}
                disabled={isPending}
                fullWidth
                label="توضیحات"
                multiline
                minRows={5}
                required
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
