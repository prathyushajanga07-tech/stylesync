
/**
 * StyleSync - Centralized Storage Utilities
 *
 * Provides safe and consistent localStorage operations.
 */

export const readStorage = (key, fallback = null) => {
  try {
    const value = localStorage.getItem(key);

    if (value === null) {
      return fallback;
    }

    return JSON.parse(value);
  } catch (error) {
    console.error(`StyleSync: Failed to read "${key}"`, error);
    return fallback;
  }
};

export const writeStorage = (key, value) => {
  try {
    const serializedValue = JSON.stringify(value);

    if (serializedValue === undefined) {
      throw new Error("Value could not be serialized.");
    }

    localStorage.setItem(key, serializedValue);
    return true;
  } catch (error) {
    console.error(`StyleSync: Failed to save "${key}"`, error);
    return false;
  }
};

export const removeStorage = (key) => {
  try {
    localStorage.removeItem(key);
    return true;
  } catch (error) {
    console.error(`StyleSync: Failed to remove "${key}"`, error);
    return false;
  }
};

export const hasStorage = (key) => {
  try {
    return localStorage.getItem(key) !== null;
  } catch (error) {
    console.error(`StyleSync: Failed to check "${key}"`, error);
    return false;
  }
};

export const clearStyleSyncStorage = () => {
  try {
    const keys = Object.keys(localStorage).filter((key) =>
      key.startsWith("stylesync-")
    );

    keys.forEach((key) => localStorage.removeItem(key));

    return true;
  } catch (error) {
    console.error("StyleSync: Failed to clear application storage", error);
    return false;
  }
};
