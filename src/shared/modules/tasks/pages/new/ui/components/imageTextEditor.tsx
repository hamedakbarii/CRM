import { useState, useRef, DragEvent, ClipboardEvent, ChangeEvent } from 'react';

interface ImageItem {
    id: number;
    src: string;
    name: string;
    file: string;
    fileName: string;
    fileExtension: string;
}

interface ImageTextEditorProps {
    field?: {
        value?: any;
        onChange: (value: string) => void;
        name?: string;
    };
    onImagesChange?: (images: ImageItem[]) => void;
}

const stripHtml = (html: string): string => {
    const tmp = document.createElement('div');
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || '';
};

const ImageTextEditor = ({ field, onImagesChange }: ImageTextEditorProps) => {
    const [content, setContent] = useState(field?.value || '');
    const [images, setImages] = useState<ImageItem[]>([]);
    const [isDragging, setIsDragging] = useState(false);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    const fileToBase64 = (file: File): Promise<string> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => {
                const result = reader.result as string;
                const base64 = result.split(',')[1] || result;
                resolve(base64);
            };
            reader.onerror = (error) => reject(error);
        });
    };

    const getFileExtension = (filename: string): string => {
        return filename.slice((filename.lastIndexOf('.') - 1 >>> 0) + 2);
    };

    const handleImages = async (files: FileList | File[]) => {
        const fileArray = Array.from(files);
        const imageFiles = fileArray.filter((file: File) =>
            file.type.startsWith('image/')
        );

        const newImages: ImageItem[] = [];
        for (const file of imageFiles) {
            try {
                const base64 = await fileToBase64(file);
                newImages.push({
                    id: Date.now() + Math.random(),
                    src: base64,
                    name: file.name,
                    file: base64,
                    fileName: file.name,
                    fileExtension: getFileExtension(file.name)
                });
            } catch (error) {
                console.error('خطا در تبدیل تصویر:', error);
            }
        }

        if (newImages.length > 0) {
            const updatedImages = [...images, ...newImages];
            setImages(updatedImages);
            onImagesChange?.(updatedImages);
        }
    };

    const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const handleDrop = async (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(false);
        await handleImages(e.dataTransfer.files);
    };

    const handlePaste = async (e: ClipboardEvent<HTMLTextAreaElement>) => {
        const items = e.clipboardData?.items;
        if (items) {
            const imageFiles: File[] = [];
            for (const item of items) {
                if (item.type.startsWith('image/')) {
                    const file = item.getAsFile();
                    if (file) {
                        imageFiles.push(file);
                    }
                }
            }
            if (imageFiles.length > 0) {
                e.preventDefault();
                await handleImages(imageFiles);
            }
        }
    };

    const handleContentChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
        const newContent = e.target.value;
        setContent(newContent);
        field?.onChange(newContent);
    };

    // const removeImage = (id: number) => {
    //     const updatedImages = images.filter(img => img.id !== id);
    //     setImages(updatedImages);
    //     onImagesChange?.(updatedImages);
    // };

    const hasHtmlContent = (text: string): boolean => {
        return /<[^>]+>/g.test(text);
    };

    const textareaValue = hasHtmlContent(content) ? stripHtml(content) : content;


    return (
        <div style={styles.container}>
            <div
                style={{
                    ...styles.editorWrapper,
                    ...(isDragging ? styles.dragging : {})
                }}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
            >
                <textarea
                    ref={textareaRef}
                    value={textareaValue}
                    onChange={handleContentChange}
                    onPaste={handlePaste}
                    placeholder="متن خود را اینجا بنویسید... (می‌توانید تصویر پیست کنید یا درگ کنید)"
                    style={styles.textarea}
                    name={field?.name}
                />
                {/* {images.length > 0 && (
                    <div style={styles.imagesContainer}>
                        <div style={styles.imagesGrid}>
                            {images.map((img) => (
                                <div key={img.id} style={styles.imageWrapper}>
                                    <img
                                        src={img.src}
                                        alt={img.name}
                                        style={styles.image}
                                    />
                                    <button
                                        onClick={() => removeImage(img.id)}
                                        style={styles.deleteBtn}
                                        type="button"
                                    >
                                        ×
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                )} */}
            </div>
        </div>
    );
};

export default ImageTextEditor;

const styles = {
    container: {
        maxWidth: '100%',
        margin: '0 auto',
        fontFamily: 'Vazir, Tahoma, sans-serif',
        direction: 'rtl' as const,
    },
    editorWrapper: {
        borderRadius: '8px',
        padding: '',
        backgroundColor: '#fafafa',
        transition: 'all 0.3s ease',
    },
    dragging: {
        borderColor: '#4CAF50',
        backgroundColor: '#e8f5e9',
    },
    textarea: {
        width: '100%',
        minHeight: '200px',
        padding: '10px',
        fontSize: '16px',
        border: '1px solid #ddd',
        borderRadius: '8px',
        resize: 'none' as const,
        fontFamily: 'inherit',
        lineHeight: '1.6',
    },
    imagesContainer: {
        marginTop: '5px',
        paddingTop: '5px',
        borderTop: '1px solid #eee',
    },
    imagesTitle: {
        margin: '0 0 15px 0',
        color: '#333',
    },
    imagesGrid: {
        display: 'flex',
        flexWrap: 'wrap' as const,
        gap: '10px',
    },
    imageWrapper: {
        position: 'relative' as const,
        width: '120px',
        height: '120px',
    },
    image: {
        width: '100%',
        height: '100%',
        objectFit: 'cover' as const,
        borderRadius: '8px',
        cursor: 'pointer',
        border: '2px solid transparent',
        transition: 'border-color 0.2s',
    },
    deleteBtn: {
        position: 'absolute' as const,
        top: '-8px',
        right: '-8px',
        width: '24px',
        height: '24px',
        borderRadius: '50%',
        border: 'none',
        backgroundColor: '#f44336',
        color: 'white',
        cursor: 'pointer',
        fontSize: '16px',
        lineHeight: '1',
        display: 'flex' as const,
        alignItems: 'center',
        justifyContent: 'center',
    },
    hint: {
        marginTop: '10px',
        color: '#666',
        fontSize: '14px',
        textAlign: 'center' as const,
    },
};