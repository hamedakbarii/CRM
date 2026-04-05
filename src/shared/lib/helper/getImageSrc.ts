const getImageSrc = (picture: string | null | undefined): string => {
  if (!picture) return "/images/noProfile.png";
  if (picture.startsWith("data:")) return picture;
  return `data:image/jpeg;base64,${picture}`;
};

export {getImageSrc}