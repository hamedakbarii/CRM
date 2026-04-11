// اول LogoUpload رو بسازید
// فایل: src/shared/ui/LogoUpload.tsx

import { useCallback } from "react";
import { ICONS } from "@/shared/constants/icons";
import fileHelper from "@/shared/lib/helper/fileHelper";
import { cn } from "@/shared/lib/utils/cn";
import { getImageSrc } from "@/shared/lib/helper/getImageSrc";

interface LogoUploadProps {
    value?: string | null;
    onChange: (base64: string) => void;
    disabled?: boolean;
    className?: string;
    imageClassName?: string;
}

export const LogoUpload = ({
    value,
    onChange,
    disabled,
    className,
    imageClassName,
}: LogoUploadProps) => {
    const handleFileChange = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const base64 = (await fileHelper().toBase64(file)) as string;
        const base64WithoutPrefix = base64.replace(/^data:.+;base64,/, "");

        onChange(base64WithoutPrefix);
    }, [onChange]);

    const handleRemove = useCallback(() => {
        onChange("");
    }, [onChange]);

    // ساخت URL برای نمایش
    const previewUrl = value ? `data:image/jpeg;base64,${value}` : null;

    return (
        <div className={cn("flex flex-col items-center gap-2", className)}>
            {previewUrl ? (
                <div className="relative">
                    <img
                        src={getImageSrc(value!)}
                        alt="لوگو"
                        className={cn("rounded-full object-cover border-2 border-gray-200", imageClassName)}
                    />
                    {!disabled && (
                        <button
                            type="button"
                            onClick={handleRemove}
                            className="absolute -top-1 -right-1 size-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors"
                        >
                            <ICONS.Close className="size-3" />
                        </button>
                    )}
                </div>
            ) : (
                <label
                    className={cn(
                        "flex flex-col items-center justify-center cursor-pointer",
                        !disabled && "hover:opacity-80 transition-opacity",
                        disabled && "opacity-50 cursor-not-allowed"
                    )}
                >
                    <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        disabled={disabled}
                        className="hidden"
                    />
                    <div className={cn(
                        "rounded-full bg-gray-100 border-2 border-dashed border-gray-300 flex items-center justify-center",
                        imageClassName
                    )}>
                        <ICONS.Image className="size-8 text-gray-400" />
                    </div>
                    <span className="text-xs text-gray-500 mt-1">
                        {disabled ? "لوگو" : "انتخاب لوگو"}
                    </span>
                </label>
            )}
        </div>
    );
};