export function Button({
  as: Component = 'button',
  variant = 'outline',
  size = 'md',
  fullWidth = false,
  className = '',
  type,
  disabled = false,
  onClick,
  tabIndex,
  'aria-disabled': ariaDisabled,
  children,
  ...rest
}) {
  const normalizedVariant = variant === 'secondary' ? 'outline' : variant;
  const classes = [
    'btn',
    `btn--${normalizedVariant}`,
    size === 'sm' ? 'btn--sm' : '',
    fullWidth ? 'btn--full' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const isNativeButton = Component === 'button';

  const handleClick = (event) => {
    if (disabled && !isNativeButton) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    onClick?.(event);
  };

  return (
    <Component
      {...rest}
      type={isNativeButton ? type ?? 'button' : undefined}
      disabled={isNativeButton ? disabled : undefined}
      aria-disabled={!isNativeButton && disabled ? true : ariaDisabled}
      tabIndex={!isNativeButton && disabled ? -1 : tabIndex}
      className={classes}
      onClick={handleClick}
    >
      {children}
    </Component>
  );
}
