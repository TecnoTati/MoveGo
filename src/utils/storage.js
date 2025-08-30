export const getStorage = (key, defaultValue = null) => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.error('Error reading from localStorage', error);
    return defaultValue;
  }
};

export const setStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new Event('storage'));
  } catch (error) {
    console.error('Error writing to localStorage', error);
  }
};

export const createStorage = (key, initialValue) => ({
  get: () => getStorage(key, initialValue),
  set: (value) => setStorage(key, value)
});