const getItem = (key: string) => {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : null;
  } catch (error) {
    console.error(error);
    return null;
  }
};

const setItem = (key: string, value: any) =>
  localStorage.setItem(key, JSON.stringify(value));

const removeItem = (key: string) => sessionStorage.removeItem(key);

const localStorageUtils = {
  getItem,
  setItem,
  removeItem,
};
export default localStorageUtils;
