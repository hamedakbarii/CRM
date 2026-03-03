import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAbortableCall } from "@/shared/hooks/useAbortableCall";

import { editTaskLabel } from "../../services";

import toast from "@/shared/ui/toast";
import { DialogUI } from "@/shared/ui/dialogUI";
import { FormField } from "@/shared/ui/formField";
import { TextFieldUI } from "@/shared/ui/textFieldUI";
import { SubmitButtons } from "@/shared/ui/submitButtons";

import { useTaskLabelsCtx } from "../context/hooks";

import { AddTaskBoardSchema } from "../../schema";

interface EditTaskLabelProps {
  onClose: () => void;
}

type IForm = z.infer<typeof AddTaskBoardSchema>;

export const EditTaskLabel = ({ onClose }: EditTaskLabelProps) => {
  const {
    states: { taskLabel },
    handlers: { getTaskLabelsList },
  } = useTaskLabelsCtx();
  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
  } = useForm<IForm>({
    defaultValues: {
      name: taskLabel?.name ?? "",
      color: taskLabel?.color ?? "#3b82f6",
    },
    resolver: zodResolver(AddTaskBoardSchema),
  });

  const handleClose = () => {
    reset();
    onClose();
  };

  const { isPending, onSubmit } = useAbortableCall(
    async (values: IForm, { signal }) => {
      if (!taskLabel) return null;

      const { message } = await editTaskLabel(
        {
          id: taskLabel.id,
          name: values.name,
          color: values.color,
        },
        {
          signal,
        }
      );

      return message;
    },
    (message) => {
      if (message) toast.success(message);

      getTaskLabelsList({});
      handleClose();
    },
    (error) => console.error("ERROR_IN_EDITING_TASK_LABEL_FORM", error)
  );

  return (
    <DialogUI
      open
      title={`ویرایش برچسب ${taskLabel?.name}`}
      onClose={handleClose}
      contentClassName="!pb-12 !pt-4"
      maxWidth="xs"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
        <div className="!space-y-1">
          <FormField
            control={control}
            name="name"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI {...field} disabled={isPending} label="عنوان" />
            )}
          />
        </div>
        <div className="!space-y-1">
          <FormField
            control={control}
            name="color"
            errors={errors}
            renderField={(field) => (
              <TextFieldUI
                {...field}
                disabled={isPending}
                type="color"
                label="رنگ"
              />
            )}
          />
        </div>

        <div className="absolute right-1/2 translate-x-1/2 bottom-0 flex items-center justify-center gap-2">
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
