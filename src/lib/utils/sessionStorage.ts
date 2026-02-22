const getItem = (key: string) => {
  try {
    const value = sessionStorage.getItem(key);
    return value ? JSON.parse(value) : null;
  } catch (error) {
    console.error(error);
    return null;
  }
};

const setItem = (key: string, value: any) =>
  sessionStorage.setItem(key, JSON.stringify(value));

const removeItem = (key: string) => sessionStorage.removeItem(key);

const sessionStorageUtils = {
  getItem,
  setItem,
  removeItem,
};
export default sessionStorageUtils;
