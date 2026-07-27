import { cn } from "@/shared/lib";

import { ButtonUI } from "@/shared/ui/buttonUI";
import { TooltipUI } from "@/shared/ui/tooltipUI";

import { ICONS } from "@/shared/constants/icons";
import { DialogUI } from "@/shared/ui/dialogUI";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { useSalesProspectActivitiesCtx } from "../context/hooks";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AddSalesProspectActivitiesSchema } from "../../../../../schema";
import { FormField } from "@/shared/ui/formField";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { addSalesProspectActivity } from "../../../../../services";

type IForm = z.infer<typeof AddSalesProspectActivitiesSchema>;

export const Actions = () => {
  const {
    states: { actions },
    actions: { setActions },
  } = useSalesProspectActivitiesCtx();
  const { salesProspectId } = useParams<{ salesProspectId: string }>();

  const actionButtons = [
    {
      icon: <ICONS.Add className={cn("size-5", "text-green-600")} />,
      onClick: () => setActions((prev) => ({ ...prev, add: true })),
      label: "افزودن فعالیت",
    },
  ];

  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
  } = useForm<IForm>({
    defaultValues: {
      title: "",
      message: "",
      employeeId: undefined,
      dateOfCompletion: "",
      endDate: "",
      reminderDate: "",
      activityType: undefined,
      activityTitle: "",
    },
    resolver: zodResolver(AddSalesProspectActivitiesSchema),
  });

  const onSubmit = async (values: IForm) => {
    if (!salesProspectId) {
      toast.error("شناسه سرنخ یافت نشد");
      return;
    }

    try {
      const response = await addSalesProspectActivity(Number(salesProspectId), {
        title: values.title,
        message: values.message,
        employeeId: values.employeeId,
        dateOfCompletion: values.dateOfCompletion,
        endDate: values.endDate,
        reminderDate: values.reminderDate,
        activityType: values.activityType,
        activityTitle: values.activityTitle,
      } as unknown as any);

      if (response?.message) {
        toast.success(response.message);
      } else {
        toast.success("فعالیت با موفقیت ثبت شد");
      }

      reset();
      setActions((prev) => ({ ...prev, add: false }));
    } catch (error) {
      console.error("ERROR_IN_ADDING_SALES_PROSPECT_ACTIVITY", error);
      toast.error("ثبت فعالیت با خطا مواجه شد");
    }
  };

  return (
    <div className="flex items-center gap-2">
      {actionButtons.map((a) => (
        <TooltipUI key={a.label} title={a.label} placement="bottom">
          <ButtonUI
            onClick={a.onClick}
            className={cn(
              "min-w-fit! p-1.5! bg-transparent! disabled:bg-gray-300/50! opacity-60 hover:opacity-100 border! border-gray-300! shadow-sm!",
            )}
          >
            {a.icon}
          </ButtonUI>
        </TooltipUI>
      ))}

      {actions.add && (
        <DialogUI
          open
          title="افزودن فعالیت"
          onClose={() => {
            setActions((prev) => ({ ...prev, add: false }));
            reset();
          }}
        >
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col gap-2"
          >
            <div className="space-y-1!">
              <FormField
                control={control}
                name="title"
                errors={errors}
                renderField={(field) => (
                  <TextFieldUI {...field} label="عنوان" required />
                )}
              />
            </div>
            <div className="space-y-1!">
              <FormField
                control={control}
                name="message"
                errors={errors}
                renderField={(field) => (
                  <TextFieldUI {...field} label="پیام" required />
                )}
              />
            </div>

            <div className="space-y-1!">
              <FormField
                control={control}
                name="employeeId"
                errors={errors}
                renderField={(field) => (
                  <TextFieldUI {...field} label="شناسه کارمند" type="number" />
                )}
              />
            </div>

            <div className="space-y-1!">
              <FormField
                control={control}
                name="dateOfCompletion"
                errors={errors}
                renderField={(field) => (
                  <TextFieldUI {...field} label="تاریخ اتمام" />
                )}
              />
            </div>

            <div className="space-y-1!">
              <FormField
                control={control}
                name="endDate"
                errors={errors}
                renderField={(field) => (
                  <TextFieldUI {...field} label="تاریخ پایان" />
                )}
              />
            </div>

            <div className="space-y-1!">
              <FormField
                control={control}
                name="reminderDate"
                errors={errors}
                renderField={(field) => (
                  <TextFieldUI {...field} label="تاریخ یادآوری" />
                )}
              />
            </div>

            <div className="space-y-1!">
              <FormField
                control={control}
                name="activityType"
                errors={errors}
                renderField={(field) => (
                  <TextFieldUI {...field} label="نوع فعالیت" type="number" />
                )}
              />
            </div>

            <div className="space-y-1!">
              <FormField
                control={control}
                name="activityTitle"
                errors={errors}
                renderField={(field) => (
                  <TextFieldUI {...field} label="عنوان فعالیت" />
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
      )}
    </div>
  );
};
