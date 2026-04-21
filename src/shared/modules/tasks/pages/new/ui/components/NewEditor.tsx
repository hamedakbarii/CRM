import React, { useState, useEffect, useCallback } from 'react';
import Editor from 'react-textflux';
import "react-textflux/dist/react-textflux.css";
import { UseControllerReturn } from 'react-hook-form';
import './editor-override.css'

interface INewEditorProps {
    field: UseControllerReturn<any, any>['field'];
    onImagesChange?: (files: any[]) => void;
    initialValue?: string;
}

const NewEditor: React.FC<INewEditorProps> = ({
    field,
    onImagesChange,
    initialValue
}) => {
    const [content, setContent] = useState<string>(field.value || initialValue || '');

    // همگام‌سازی با react-hook-form
    useEffect(() => {
        if (field.value !== content) {
            field.onChange(content);
        }
    }, [content, field]);

    // بارگذاری مقدار اولیه از backend
    useEffect(() => {
        if (initialValue && !field.value) {
            setContent(initialValue);
        }
    }, [initialValue, field.value]);

    // تابع آپلود تصویر (پشتیبانی از کپی/پیست و درگ اند دراپ)
    const handleMediaUpload = useCallback(async (file: File, type: 'image' | 'video') => {
        // تبدیل فایل به Base64 برای ارسال به backend
        const toBase64 = (file: File): Promise<string> => {
            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = () => resolve(reader.result as string);
                reader.onerror = reject;
                reader.readAsDataURL(file);
            });
        };

        const base64 = await toBase64(file);

        // اگر نیاز به آپلود روی سرور دارید، اینجا می‌توانید به API خودتان درخواست بزنید
        // const formData = new FormData();
        // formData.append('file', file);
        // const response = await fetch('/api/upload', { method: 'POST', body: formData });
        // const data = await response.json();
        // return { url: data.url, type, name: file.name };

        // برای دمو و ذخیره موقت، از Base64 استفاده می‌کنیم
        // توجه: در پروژه واقعی، بهتر است تصاویر روی سرور آپلود شوند و URL برگردانده شود
        return { url: base64, type, name: file.name };
    }, []);

    // هندل کردن تغییرات محتوا
    const handleChange = useCallback((newContent: string) => {
        setContent(newContent);

        // اگر نیاز به استخراج تصاویر از محتوا دارید
        if (onImagesChange) {
            const imgRegex = /<img[^>]+src="([^">]+)"/g;
            const matches = [...newContent.matchAll(imgRegex)];
            const images = matches.map((match, index) => ({
                id: index + 1,
                file: match[1],
                fileName: `image-${index + 1}.png`,
                fileExtension: '.png'
            }));
            onImagesChange(images);
        }
    }, [onImagesChange]);

    return (
        <div className="custom-editor-wrapper">
            <Editor
                theme="light"
                value={content}
                onChange={handleChange}
                onMediaUpload={handleMediaUpload}
                placeholder="توضیحات تسک را وارد کنید..."
            />
        </div>
    );
};

export default NewEditor;