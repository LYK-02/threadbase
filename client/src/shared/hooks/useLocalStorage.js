import { useCallback, useEffect, useState } from 'react';

function resolveFallback(initialValue) {
  return typeof initialValue === 'function' ? initialValue() : initialValue;
}

function readFromStorage(key, fallback) {
  if (typeof window === 'undefined') return fallback;

  try {
    const item = window.localStorage.getItem(key);
    return item !== null ? JSON.parse(item) : fallback;
  } catch {
    return fallback;
  }
}

export function useLocalStorage(key, initialValue) {
  const [entry, setEntry] = useState(() => ({
    key,
    value: readFromStorage(key, resolveFallback(initialValue)),
  }));

  let activeValue = entry.value;
  if (entry.key !== key) {
    activeValue = readFromStorage(key, resolveFallback(initialValue));
    setEntry({ key, value: activeValue });
  }

  useEffect(() => {
    if (typeof window === 'undefined' || entry.key !== key) return;

    try {
      if (entry.value === undefined) {
        window.localStorage.removeItem(key);
      } else {
        window.localStorage.setItem(key, JSON.stringify(entry.value));
      }
    } catch {
      // Ignore storage quota or private-mode errors
    }
  }, [key, entry]);

  const setStoredValue = useCallback(
    (next) => {
      setEntry((prev) => {
        const nextValue = typeof next === 'function' ? next(prev.value) : next;
        return { key, value: nextValue };
      });
    },
    [key]
  );

  return [activeValue, setStoredValue];
}
