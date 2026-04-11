 const getImageSrc = (src: string) => {
    if (!src) return '';
    if (src.startsWith('data:image')) return src;
    return `data:image/jpeg;base64,${src}`;
  };

export {getImageSrc}