import * as z from "zod";
import { useState, useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormField } from "@/shared/ui/formField";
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
    watch,
  } = useForm<IForm>({
    defaultValues: {
      content: content ?? "",
    },
    resolver: zodResolver(WriteTaskCommentSchema),
  });

  const [showActionButton, setShowActionButton] = useState(!!content);
  const contentValue = watch("content");
  const blurTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const hasValidContent = contentValue && contentValue.trim().length > 0;

  useEffect(() => {
    if (hasValidContent) {
      setShowActionButton(true);
    }
  }, [hasValidContent]);

  useEffect(() => {
    return () => {
      if (blurTimeoutRef.current) {
        clearTimeout(blurTimeoutRef.current);
      }
    };
  }, []);

  const handleReset = () => {
    reset();
    clearErrors();
  };

  const onSubmition = async (values: IForm) => {
    await onSubmit(values);
    handleReset();
    setShowActionButton(false);
  };

  const handleEditorFocus = () => {
    if (blurTimeoutRef.current) {
      clearTimeout(blurTimeoutRef.current);
      blurTimeoutRef.current = null;
    }
    setShowActionButton(true);
  };

  // const handleEditorBlur = () => {
  //   blurTimeoutRef.current = setTimeout(() => {
  //     if (!hasValidContent) {
  //       setShowActionButton(false);
  //     }
  //     blurTimeoutRef.current = null;
  //   }, 200);
  // };

  const handleCancel = () => {
    if (onCancel) onCancel();
    handleReset();
    setShowActionButton(false);
  };

  return (
    <form onSubmit={handleSubmit(onSubmition)} className="w-full space-y-14">
      <div className="space-y-1! relative">
        <FormField
          control={control}
          name="content"
          errors={errors}
          renderField={(field) => (
            <div onClick={handleEditorFocus} className="relative">
              <NewEditor
                field={field}
                isLessHeight={true}
                // onFocus={handleEditorFocus}
                // onBlur={handleEditorBlur}
              />
            </div>
          )}
        />

        {/* نمایش دکمه‌ها با انیمیشن */}
        <div
          className={`absolute w-full bottom-0 transform transition-all duration-300 ease-in-out ${
            showActionButton
              ? "opacity-100 translate-y-0"
              : "opacity-0 translate-y-4 pointer-events-none"
          }`}
        >
          <SubmitButtons
            loading={disabled}
            disabled={disabled || !hasValidContent}
            submitLabel="ثبت نظر"
            onCancel={handleCancel}
          />
        </div>
      </div>
    </form>
  );
};
