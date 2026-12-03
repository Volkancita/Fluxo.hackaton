import { useState, useEffect } from 'react';

export function useLocalStorageState(key, defaultValue = null) {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : defaultValue;
    } catch {
      return defaultValue;
    }
  });

  useEffect(() => {
    try {
      if (value !== null && value !== undefined) {
        localStorage.setItem(key, JSON.stringify(value));
      } else {
        localStorage.removeItem(key);
      }
    } catch {
      // Ignorar errores de cuota de almacenamiento
    }
  }, [key, value]);

  return [value, setValue];
}