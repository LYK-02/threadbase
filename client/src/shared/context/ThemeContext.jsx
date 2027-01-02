import { createContext, useCallback, useContext, useEffect, useMemo } from 'react';
import { THEME_STORAGE_KEY } from '../constants';
import { useLocalStorage } from '../hooks/useLocalStorage';

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [storedTheme, setStoredTheme] = useLocalStorage(THEME_STORAGE_KEY, 'dark');
  const theme = storedTheme === 'light' ? 'light' : 'dark';

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const setTheme = useCallback(
    (next) => {
      if (typeof next === 'function') {
        setStoredTheme((prev) => {
          const normalizedPrev = prev === 'light' ? 'light' : 'dark';
          return next(normalizedPrev) === 'light' ? 'light' : 'dark';
        });
        return;
      }
      setStoredTheme(next === 'light' ? 'light' : 'dark');
    },
    [setStoredTheme]
  );

  const toggleTheme = useCallback(() => {
    setStoredTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, [setStoredTheme]);

  const value = useMemo(
    () => ({
      theme,
      isDark: theme !== 'light',
      setTheme,
      toggleTheme,
    }),
    [theme, setTheme, toggleTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (ctx === null) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return ctx;
}
