// Local storage service for persisting application data
import { STORAGE_KEYS } from '../utils/constants.js';

// Generic storage operations
export const getFromStorage = (key, defaultValue = null) => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.error(`Error reading from localStorage (${key}):`, error);
    return defaultValue;
  }
};

export const setToStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error(`Error writing to localStorage (${key}):`, error);
    return false;
  }
};

export const removeFromStorage = (key) => {
  try {
    localStorage.removeItem(key);
    return true;
  } catch (error) {
    console.error(`Error removing from localStorage (${key}):`, error);
    return false;
  }
};

export const clearAllStorage = () => {
  try {
    Object.values(STORAGE_KEYS).forEach(key => {
      localStorage.removeItem(key);
    });
    return true;
  } catch (error) {
    console.error('Error clearing localStorage:', error);
    return false;
  }
};

// Specific storage operations
export const getHistory = () => {
  return getFromStorage(STORAGE_KEYS.HISTORY, []);
};

export const saveHistory = (history) => {
  return setToStorage(STORAGE_KEYS.HISTORY, history);
};

export const getSavedItems = () => {
  return getFromStorage(STORAGE_KEYS.SAVED_ITEMS, []);
};

export const saveSavedItems = (items) => {
  return setToStorage(STORAGE_KEYS.SAVED_ITEMS, items);
};

export const getAnnotations = () => {
  return getFromStorage(STORAGE_KEYS.ANNOTATIONS, {});
};

export const saveAnnotations = (annotations) => {
  return setToStorage(STORAGE_KEYS.ANNOTATIONS, annotations);
};

export const getThumbnails = () => {
  return getFromStorage(STORAGE_KEYS.THUMBNAILS, {});
};

export const saveThumbnails = (thumbnails) => {
  return setToStorage(STORAGE_KEYS.THUMBNAILS, thumbnails);
};

// Utility functions for specific data types
export const addToHistory = (item) => {
  const history = getHistory();
  const newHistory = [item, ...history];
  return saveHistory(newHistory);
};

export const removeFromHistory = (itemId) => {
  const history = getHistory();
  const newHistory = history.filter(item => item.id !== itemId);
  return saveHistory(newHistory);
};

export const addToSavedItems = (item) => {
  const savedItems = getSavedItems();
  const newSavedItems = [item, ...savedItems];
  return saveSavedItems(newSavedItems);
};

export const removeFromSavedItems = (itemId) => {
  const savedItems = getSavedItems();
  const newSavedItems = savedItems.filter(item => item.id !== itemId);
  return saveSavedItems(newSavedItems);
};