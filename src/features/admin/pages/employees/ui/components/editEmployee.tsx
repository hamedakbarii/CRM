import { z } from "zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { editEmployee } from "../../services";
import { getUsersSelectList } from "@/shared/services";
import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import { numberCheck } from "@/shared/lib/helper/numberCheck";

import { DialogUI } from "@/shared/ui/dialogUI";
import { FormField } from "@/shared/ui/formField";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import toast from "@/shared/ui/toast";
import { AutocompleteUI } from "@/shared/ui/autoCompleteUI";
import { TextFieldUI } from "@/shared/ui/textFieldUI";

import { useEmployeesCtx } from "../context/hooks";

import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";
import { EditEmployeeSchema } from "../../schemas";
import {
  JobPosition,
  JobPositionLabels,
} from "@/shared/constants/enums/jobPosition";
import { ILoadMoreParams } from "@/shared/constants/types";

interface EditEmployeeProps {
  onClose: () => void;
}

type IForm = z.infer<typeof EditEmployeeSchema>;

const positionOptions = Object.entries(JobPosition)
  .filter(([, v]) => typeof v === "number")
  .map(([, v]) => ({
    label: JobPositionLabels[v as JobPosition],
    value: v as JobPosition,
  }));

export const EditEmployee = ({ onClose }: EditEmployeeProps) => {
  const { userInfo } = useAppSelector((s) => s.user);
  const {
    states: { employee },
    handlers: { getEmployeesList },
  } = useEmployeesCtx();

  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
  } = useForm<IForm>({
    defaultValues: {
      user: {
        label: employee?.employeeName ?? "",
        value: employee?.userId ?? 0,
      },
      jobPosition: employee?.position ?? JobPosition.None,
      email: employee?.email ?? "",
      phoneNumber: employee?.phoneNumber ?? "",
    },
    resolver: zodResolver(EditEmployeeSchema),
  });

  const [usersOptions, setUsersOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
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
      if (!userInfo || !employee) return null;

      const { message } = await editEmployee(
        {
          id: employee.employeeId,
          position: values.jobPosition,
          userId: userInfo.userId,
          email: values.email,
          phoneNumber: values.phoneNumber,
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
      title={`ویرایش کارمند ${employee?.employeeName}`}
      onClose={handleClose}
      contentClassName="!pb-16 !pt-4"
    >
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="grid grid-cols-1 sm:grid-cols-2 gap-3"
      >
        <div className="!space-y-1">
          <FormField
            control={control}
            name="user"
            errors={errors}
            renderField={(field) => (
              <AutocompleteUI
                {...field}
                disabled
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
              <AutocompleteUI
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
        <div className="!space-y-1">
          <FormField
            control={control}
            name="email"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI
                {...field}
                disabled={isPending}
                type="email"
                placeholder="examole@gmail.com"
                label="ایمیل"
              />
            )}
          />
        </div>
        <div className="!space-y-1">
          <FormField
            control={control}
            name="phoneNumber"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI
                {...field}
                disabled={isPending}
                placeholder="...09"
                label="شماره همراه"
                onChange={(v) => numberCheck(v, field.onChange)}
                slotProps={{
                  htmlInput: {
                    maxLength: 11,
                  },
                }}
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
