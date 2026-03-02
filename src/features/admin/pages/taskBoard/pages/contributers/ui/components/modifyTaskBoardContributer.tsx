import { useForm } from "react-hook-form";
import { z } from "zod";
import { useParams } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";

import { useAbortableCall } from "@/shared/hooks/useAbortableCall";
import { createTaskBoardContributer } from "../../services";

import toast from "@/shared/ui/toast";
import { DialogUI } from "@/shared/ui/dialogUI";
import { SubmitButtons } from "@/shared/ui/submitButtons";

import { useTaskBoardContributersCtx } from "../context/hooks";

import { ModifyContributersSchema } from "../../schema";
import { FormField } from "@/shared/ui/formField";
import { EmployeesList } from "@/shared/modules/employeesList";

interface ModifyTaskBoardContributerProps {
  onClose: () => void;
}

type IForm = z.infer<typeof ModifyContributersSchema>;

export const ModifyTaskBoardContributer = ({
  onClose,
}: ModifyTaskBoardContributerProps) => {
  const { taskBoardId } = useParams<{ taskBoardId: string }>();
  const {
    states: { taskBoardContributersList },
    handlers: { getTaskBoardContributersList },
  } = useTaskBoardContributersCtx();
  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
  } = useForm<IForm>({
    defaultValues: {
      employeeIds: taskBoardContributersList?.list.map(
        (item) => item.employeeId
      ),
    },
    resolver: zodResolver(ModifyContributersSchema),
  });

  const handleClose = () => {
    reset();
    onClose();
  };

  const { isPending, onSubmit } = useAbortableCall(
    async (values: IForm, { signal }) => {
      if (!taskBoardId) return;

      const { message } = await createTaskBoardContributer(
        {
          employeeId: values.employeeIds,
          taskBoardId: Number(taskBoardId),
        },
        {
          signal,
        }
      );

      return message;
    },
    (message) => {
      if (message) toast.success(message);

      getTaskBoardContributersList({});
      handleClose();
    },
    (error) =>
      console.error("ERROR_IN_MODIFYING_TASK_BOARD_CONTRIBUTERS_FORM", error)
  );

  return (
    <DialogUI
      open
      title="تغییر اعضا"
      onClose={handleClose}
      fullScreen
      contentClassName="!pb-12 !pt-4"
    >
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="min-h-80 space-y-3 h-full"
      >
        <div className="!space-y-1 size-full">
          <FormField
            control={control}
            errors={errors}
            name="employeeIds"
            renderField={(field) => <EmployeesList {...field} />}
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
