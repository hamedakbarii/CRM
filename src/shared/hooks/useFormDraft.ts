// hooks/useFormDraft.ts
import { useEffect, useRef } from 'react';
import { UseFormReturn, FieldValues } from 'react-hook-form';
import localStorageUtils from '@/shared/lib/utils/localStorage';

interface UseFormDraftOptions<T extends FieldValues> {
    draftKey: string;
    form: UseFormReturn<T>;
    excludeFields?: (keyof T)[];
    enabled?: boolean;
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

    // auto save draft
    useEffect(() => {
        if (!enabled) return;

        const subscription = form.watch((values) => {
            if (isSubmittedRef.current) return;

            // delete additional fields like files
            const { ...draftData } = values as T;
            excludeFields.forEach((field) => {
                delete draftData[field];
            });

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

    // Restore draft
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

    const clearDraft = () => {
        localStorageUtils.removeItem(draftKey);
        isSubmittedRef.current = false;
    };

    const markAsSubmitted = () => {
        isSubmittedRef.current = true;
    };

    return {
        clearDraft,
        markAsSubmitted,
        hasDraft: () => !!localStorageUtils.getItem(draftKey),
    };
}