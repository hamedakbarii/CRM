import { cn } from "../lib";
import { ITextFieldUiKitProps, TextFieldUI } from "./textFieldUI";

interface ITextAreaProps extends ITextFieldUiKitProps {
  containerClassName?: string;
  maxContextLength?: number;
}

export const TextAreaUI = ({
  maxContextLength,
  containerClassName,
  ...props
}: ITextAreaProps) => {
  return (
    <div className={cn("relative", containerClassName)}>
      <TextFieldUI
        {...props}
        onChange={(v) => {
          if (!props.onChange) return;

          if (!maxContextLength) return props.onChange(v);

          if (v.length <= maxContextLength) return props.onChange(v);

          return props.onChange(v.slice(0, maxContextLength));
        }}
      />
      {maxContextLength && (
        <p className="absolute -bottom-2 left-1.5 cursor-default bg-white shadow-sm px-2 py-1 border border-gray-300 rounded-sm text-xs">
          {`${maxContextLength.toLocaleString("fa-IR")} / ${(
            (props.value as string) || ""
          ).length.toLocaleString("fa-IR")}`}
        </p>
      )}
    </div>
  );
};
