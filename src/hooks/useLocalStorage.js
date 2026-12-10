import { useState, useEffect } from 'react';

export default function useLocalStorage(key, initial, transform) {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(key);
      const parsed = saved !== null ? JSON.parse(saved) : initial;
      return transform ? transform(parsed) : parsed;
    } catch {
      return initial;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // storage full or blocked: ignore
    }
  }, [key, value]);

  return [value, setValue];
}
