import { z } from "zod";
import { AddEmployeeSchema } from "../../schemas";
import { useForm } from "react-hook-form";
import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";

import { getUsersSelectList } from "@/shared/services";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { createEmployee } from "../../services";
import { useAppSelector } from "@/app/store/hooks/useAppSelector";

import toast from "@/shared/ui/toast";
import { DialogUI } from "@/shared/ui/dialogUI";
import { FormField } from "@/shared/ui/formField";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { useEmployeesCtx } from "../context/hooks";
import { AutocompleteCustom } from "@/shared/ui/autoCompleteUI";

import {
  JobPosition,
  JobPositionLabels,
} from "@/shared/constants/enums/jobPosition";
import { ICustomAutoCompleteOptions } from "@/shared/ui/autoCompleteUI";
import { ILoadMoreParams } from "@/shared/constants/types";

interface AddEmployeeProps {
  onClose: () => void;
}

type IForm = z.infer<typeof AddEmployeeSchema>;

const positionOptions = Object.entries(JobPosition)
  .filter(([, v]) => typeof v === "number")
  .map(([, v]) => ({
    label: JobPositionLabels[v as JobPosition],
    value: v as JobPosition,
  }));

export const AddEmployee = ({ onClose }: AddEmployeeProps) => {
  const { userInfo } = useAppSelector((s) => s.user);
  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
  } = useForm<IForm>({
    defaultValues: {
      user: { label: "", value: 0 },
      jobPosition: JobPosition.None,
    },
    resolver: zodResolver(AddEmployeeSchema),
  });
  const {
    handlers: { getEmployeesList },
  } = useEmployeesCtx();

  const [usersOptions, setUsersOptions] = useState<
    ICustomAutoCompleteOptions<string, number>[]
  >([]);

  const handleClose = () => {
    reset();
    onClose();
  };

  const loadUsersOptions = async (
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

    setUsersOptions((prev) =>
      params.PageNumber === 1 ? [...newOptions] : [...prev, ...newOptions]
    );

    return data;
  };

  const { isPending, onSubmit } = useAbortableCall(
    async (values: IForm, { signal }) => {
      if (!userInfo) return null;

      const { message } = await createEmployee(
        {
          position: values.jobPosition,
          userId: userInfo.userId,
        },
        {
          signal,
        }
      );

      return message;
    },
    (message) => {
      if (message) toast.success(message);

      getEmployeesList({});
      handleClose();
    },
    (error) => console.error("ERROR_IN_CREATING_EMPLOYEE", error)
  );

  return (
    <DialogUI
      open
      title="افزودن کارمند"
      onClose={handleClose}
      contentClassName="!pb-12"
      maxWidth="xs"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-2">
        <div className="!space-y-1">
          <FormField
            control={control}
            name="user"
            errors={errors}
            renderField={(field) => (
              <AutocompleteCustom
                {...field}
                disabled={isPending}
                label="کاربر"
                selectOption={usersOptions}
                onLoadMore={loadUsersOptions}
              />
            )}
          />
        </div>
        <div className="!space-y-1">
          <FormField
            control={control}
            name="jobPosition"
            errors={errors}
            renderField={(field) => (
              <AutocompleteCustom
                {...field}
                disabled={isPending}
                selectOption={positionOptions}
                value={
                  positionOptions.find((o) => o.value === field.value) || null
                }
                onChange={(o) => field.onChange(o ? o.value : null)}
                label="نقش"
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
