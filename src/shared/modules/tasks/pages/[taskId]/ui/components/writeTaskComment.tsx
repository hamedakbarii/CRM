import * as z from "zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { FormField } from "@/shared/ui/formField";
// import RichTextEditor from "@/shared/ui/richTextEditor/richTextEditor";
import { SubmitButtons } from "@/shared/ui/submitButtons";

import { WriteTaskCommentSchema } from "../../../shared/schema";
import NewEditor from "../../../new/ui/components/NewEditor";

type IForm = z.infer<typeof WriteTaskCommentSchema>;
interface WriteTaskCommentProps {
  disabled?: boolean;
  content?: string;
  onSubmit: (values: IForm) => Promise<void> | void;
  onCancel?: () => void;
}

export const WriteTaskComment = ({
  disabled,
  content,
  onSubmit,
  onCancel,
}: WriteTaskCommentProps) => {
  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
    clearErrors,
  } = useForm<IForm>({
    defaultValues: {
      content: content ?? "",
    },
    resolver: zodResolver(WriteTaskCommentSchema),
  });

  const [showActionButton, setShowActionButton] = useState(true);

  const handleReset = () => {
    reset();
    clearErrors();
  };

  const onSubmition = async (values: IForm) => {
    await onSubmit(values);

    handleReset();
  };

  return (
    <form onSubmit={handleSubmit(onSubmition)} className="w-full my-2">
      <div className="!space-y-1">
        <FormField
          control={control}
          name="content"
          errors={errors}
          renderField={(field) => (
            // <RichTextEditor
            //   {...field}
            //   disabled={disabled}
            //   onFocus={() => setShowActionButton(true)}
            //   onBlur={() => setShowActionButton(false)}
            // />
            <NewEditor field={field} />
          )}
        />
      </div>
      {showActionButton && (
        <div className="flex justify-center">
          <SubmitButtons
            loading={disabled}
            disabled={disabled}
            onCancel={() => {
              if (onCancel) onCancel();
              handleReset();
              setShowActionButton(false);
            }}
          />
        </div>
      )}
    </form>
  );
};
