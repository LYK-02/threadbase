import { createContext, useCallback, useContext, useId, useMemo, useState } from 'react';

const TabsContext = createContext(null);

function useTabsContext(componentName) {
  const context = useContext(TabsContext);
  if (!context) {
    throw new Error(`${componentName} must be used inside <Tabs>`);
  }
  return context;
}

export function Tabs({ defaultValue, value, onChange, className = '', children }) {
  const [internalValue, setInternalValue] = useState(defaultValue);
  const baseId = useId();
  const isControlled = value !== undefined;
  const activeTab = isControlled ? value : internalValue;

  const setActiveTab = useCallback(
    (nextValue) => {
      if (!isControlled) {
        setInternalValue(nextValue);
      }
      onChange?.(nextValue);
    },
    [isControlled, onChange]
  );

  const contextValue = useMemo(
    () => ({
      activeTab,
      setActiveTab,
      baseId,
    }),
    [activeTab, setActiveTab, baseId]
  );

  const classes = ['tabs', className].filter(Boolean).join(' ');

  return (
    <TabsContext.Provider value={contextValue}>
      <div className={classes}>{children}</div>
    </TabsContext.Provider>
  );
}

function TabsList({ className = '', ariaLabel, 'aria-label': nativeAriaLabel, children }) {
  const classes = ['tabs__list', className].filter(Boolean).join(' ');

  const handleKeyDown = (event) => {
    const keys = ['ArrowLeft', 'ArrowRight', 'Home', 'End'];
    if (!keys.includes(event.key)) return;

    const tabs = Array.from(event.currentTarget.querySelectorAll('[role="tab"]:not([disabled])'));
    if (tabs.length === 0) return;

    const currentIndex = tabs.indexOf(document.activeElement);
    if (currentIndex === -1) return;

    event.preventDefault();
    let nextIndex = currentIndex;

    if (event.key === 'ArrowRight') nextIndex = (currentIndex + 1) % tabs.length;
    if (event.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
    if (event.key === 'Home') nextIndex = 0;
    if (event.key === 'End') nextIndex = tabs.length - 1;

    tabs[nextIndex].focus();
    tabs[nextIndex].click();
  };

  return (
    <div
      role="tablist"
      aria-orientation="horizontal"
      aria-label={nativeAriaLabel ?? ariaLabel}
      className={classes}
      onKeyDown={handleKeyDown}
    >
      {children}
    </div>
  );
}

function TabsTab({ value, className = '', disabled = false, children }) {
  const { activeTab, setActiveTab, baseId } = useTabsContext('Tabs.Tab');
  const isSelected = activeTab === value;
  const classes = ['tabs__tab', isSelected ? 'tabs__tab--active' : '', className]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      type="button"
      role="tab"
      id={`${baseId}-tab-${value}`}
      aria-selected={isSelected}
      aria-controls={`${baseId}-panel-${value}`}
      tabIndex={isSelected ? 0 : -1}
      disabled={disabled}
      className={classes}
      onClick={() => {
        if (!disabled) setActiveTab(value);
      }}
    >
      {children}
    </button>
  );
}

function TabsPanel({ value, className = '', children }) {
  const { activeTab, baseId } = useTabsContext('Tabs.Panel');
  if (activeTab !== value) return null;

  const classes = ['tabs__panel', className].filter(Boolean).join(' ');

  return (
    <div
      role="tabpanel"
      id={`${baseId}-panel-${value}`}
      aria-labelledby={`${baseId}-tab-${value}`}
      tabIndex={0}
      className={classes}
    >
      {children}
    </div>
  );
}

Tabs.List = TabsList;
Tabs.Tab = TabsTab;
Tabs.Panel = TabsPanel;
