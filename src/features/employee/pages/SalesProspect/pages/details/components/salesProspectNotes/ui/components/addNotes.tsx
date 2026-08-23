import { ILoadMoreParams } from "@/shared/constants/types";
import { getEmployeeSelectList } from "@/shared/services";
import { IAutoCompleteUIOptions } from "@/shared/ui/autoCompleteUI";
import { DialogUI } from "@/shared/ui/dialogUI";
import { FormField } from "@/shared/ui/formField";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import toast from "@/shared/ui/toast";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useParams } from "react-router-dom";
import z from "zod";
import { useSalesProspectNotesCtx } from "../context/hooks";
import { AutocompleteMultipleUI } from "@/shared/ui/autocompleteMultipleUI";
import { useAppSelector } from "@/app/store/hooks/useAppSelector";
import { addSalesProspectNote } from "@/features/employee/pages/SalesProspect/services";
import { AddSalesProspectNoteSchema } from "@/features/employee/pages/SalesProspect/schema";

type IForm = z.infer<typeof AddSalesProspectNoteSchema>;

export default function AddNotes() {
  const {
    actions: { setActions },
  } = useSalesProspectNotesCtx();

  const [employeeOptions, setEmployeeOptions] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);

  const [employees, setEmployees] = useState<
    IAutoCompleteUIOptions<string, number>[]
  >([]);

  const { salesProspectId } = useParams<{ salesProspectId: string }>();
  const { userInfo } = useAppSelector((s) => s.user);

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

  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
    setValue,
  } = useForm<IForm>({
    defaultValues: {
      message: "",
      employeeId: undefined,
      howCanSee: undefined,
    },
    resolver: zodResolver(AddSalesProspectNoteSchema),
  });

  const onSubmit = async (values: IForm) => {
    if (!salesProspectId) {
      toast.error("شناسه سرنخ یافت نشد");
      return;
    }

    try {
      const response = await addSalesProspectNote(Number(salesProspectId), {
        data: {
          message: values.message,
          employeeId: values.employeeId,
          howCanSee: values.howCanSee,
        },
      });

      if (response?.message) {
        toast.success(response.message);
      } else {
        toast.success("یادداشت با موفقیت ثبت شد");
      }

      reset();
      setActions((prev) => ({ ...prev, add: false }));
    } catch (error) {
      console.error("ERROR_IN_ADDING_SALES_PROSPECT_NOTE", error);
      toast.error("ثبت یادداشت با خطا مواجه شد");
    }
  };

  useEffect(() => {
    if (userInfo?.employeeId) {
      console.log(userInfo);

      const defaultEmployee: IAutoCompleteUIOptions<string, number> = {
        label: userInfo.name,
        value: userInfo.employeeId,
      };

      // eslint-disable-next-line react-hooks/set-state-in-effect
      setEmployees([defaultEmployee]);

      setValue("employeeId", userInfo.employeeId);
    }
  }, [userInfo, setValue]);

  useEffect(() => {
    if (userInfo?.employeeId && employees.length === 0) {
      const defaultEmployee: IAutoCompleteUIOptions<string, number> = {
        label: userInfo.name,
        value: userInfo.employeeId,
      };
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setEmployees([defaultEmployee]);
      setValue("employeeId", userInfo.employeeId);
    }
  }, [userInfo, employees.length, setValue]);

  return (
    <DialogUI
      open
      title="افزودن یادداشت"
      onClose={() => {
        setActions((prev) => ({ ...prev, add: false }));
        reset();
      }}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-2">
        <div className="!space-y-1">
          <FormField
            control={control}
            name="message"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI {...field} label="پیام" required />
            )}
          />
        </div>

        <div className="!space-y-1">
          <FormField
            control={control}
            name="howCanSee"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI {...field} label="چگونه دیده شود" required />
            )}
          />
        </div>

        <div className="space-y-1!">
          <FormField
            control={control}
            name="employeeId"
            errors={errors}
            renderField={() => (
              <AutocompleteMultipleUI
                // disabled={isLoading}
                fullWidth
                label="کارمند"
                selectOption={employeeOptions}
                value={employees}
                onChange={setEmployees}
                onLoadMore={loadEmployeeOptions}
              />
            )}
          />
        </div>

        <SubmitButtons
          onCancel={() => {
            setActions((prev) => ({ ...prev, add: false }));
            reset();
          }}
        />
      </form>
    </DialogUI>
  );
}
