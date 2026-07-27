import { ICONS } from "@/shared/constants/icons";
import { cn } from "@/shared/lib";
import { ButtonUI } from "@/shared/ui/buttonUI";
import { TooltipUI } from "@/shared/ui/tooltipUI";
import { useSalesProspectNotesCtx } from "../context/hooks";
import { DialogUI } from "@/shared/ui/dialogUI";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AddSalesProspectNoteSchema } from "../../../../../schema";
import { FormField } from "@/shared/ui/formField";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { SubmitButtons } from "@/shared/ui/submitButtons";
import { useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { addSalesProspectNote } from "../../../../../services";

type IForm = z.infer<typeof AddSalesProspectNoteSchema>;

export default function Actions() {
  const {
    states: { actions },
    actions: { setActions },
  } = useSalesProspectNotesCtx();
  const { salesProspectId } = useParams<{ salesProspectId: string }>();

  const actionButtons = [
    {
      icon: <ICONS.Add className={cn("size-5", "text-green-600")} />,
      onClick: () => {
        setActions((prev) => ({ ...prev, add: true }));
      },
      label: "افزودن یادداشت",
    },
  ];

  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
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

  return (
    <div className="flex items-center gap-2">
      {actionButtons.map((a) => (
        <TooltipUI key={a.label} title={a.label} placement="bottom">
          <ButtonUI
            onClick={a.onClick}
            className={cn(
              "!min-w-fit !p-1.5 !bg-transparent disabled:!bg-gray-300/50 opacity-60 hover:opacity-100 !border !border-gray-300 !shadow-sm",
            )}
          >
            {a.icon}
          </ButtonUI>
        </TooltipUI>
      ))}

      {actions.add && (
        <DialogUI
          open
          title="افزودن یادداشت"
          onClose={() => {
            setActions((prev) => ({ ...prev, add: false }));
            reset();
          }}
        >
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col gap-2"
          >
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

            <div className="!space-y-1">
              <FormField
                control={control}
                name="employeeId"
                errors={errors}
                renderField={(field) => (
                  <TextFieldUI {...field} label="شناسه کارمند" type="number" />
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
}
