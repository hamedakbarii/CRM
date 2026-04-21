// hooks/useFormDraft.ts
import { useEffect, useRef } from 'react';
import { UseFormReturn, FieldValues } from 'react-hook-form';
import localStorageUtils from '@/shared/lib/utils/localStorage';

interface UseFormDraftOptions<T extends FieldValues> {
    /** کلید یکتا برای ذخیره در localStorage */
    draftKey: string;
    /** نمونه فرم از react-hook-form */
    form: UseFormReturn<T>;
    /** فیلدهایی که نباید در draft ذخیره شوند (مثل فایل‌ها) */
    excludeFields?: (keyof T)[];
    /** آیا draft فعال باشد */
    enabled?: boolean;
    /** بعد از بازیابی draft صدا زده میشه */
    onRestore?: (draft: Partial<T>) => void;
}

export function useFormDraft<T extends FieldValues>({
    draftKey,
    form,
    excludeFields = [],
    enabled = true,
    onRestore,
}: UseFormDraftOptions<T>) {
    const isSubmittedRef = useRef(false);
    const isRestoredRef = useRef(false);

    // ذخیره خودکار draft
    useEffect(() => {
        if (!enabled) return;

        const subscription = form.watch((values) => {
            if (isSubmittedRef.current) return;

            // حذف فیلدهای اضافی مثل فایل‌ها
            const { ...draftData } = values as T;
            excludeFields.forEach((field) => {
                delete draftData[field];
            });

            // فقط اگه داده معنی‌دار وجود داره ذخیره کن
            const hasData = Object.values(draftData).some(
                (v) => v !== undefined && v !== null && v !== ''
            );

            if (hasData) {
                localStorageUtils.setItem(draftKey, draftData);
            } else {
                localStorageUtils.removeItem(draftKey);
            }
        });

        return () => subscription.unsubscribe();
    }, [enabled, draftKey, form, excludeFields]);

    // بازیابی draft
    useEffect(() => {
        if (!enabled || isRestoredRef.current) return;

        const draft = localStorageUtils.getItem(draftKey) as Partial<T> | null;

        if (draft && Object.keys(draft).length > 0) {
            form.reset((prev) => ({
                ...prev,
                ...draft,
            }));
            isRestoredRef.current = true;
            onRestore?.(draft);
        }
    }, [enabled, draftKey, form, onRestore]);

    // پاک کردن draft
    const clearDraft = () => {
        localStorageUtils.removeItem(draftKey);
        isSubmittedRef.current = false;
    };

    // علامت گذاری به عنوان ارسال شده (از ذخیره مجدد جلوگیری می‌کند)
    const markAsSubmitted = () => {
        isSubmittedRef.current = true;
    };

    return {
        clearDraft,
        markAsSubmitted,
        hasDraft: () => !!localStorageUtils.getItem(draftKey),
    };
}