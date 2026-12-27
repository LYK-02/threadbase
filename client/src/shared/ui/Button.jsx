export function Button({
  as: Component = 'button',
  variant = 'outline',
  size = 'md',
  className = '',
  type,
  children,
  ...rest
}) {
  const classes = [
    'btn',
    `btn--${variant}`,
    size === 'sm' ? 'btn--sm' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const resolvedType = Component === 'button' ? type ?? 'button' : undefined;

  return (
    <Component type={resolvedType} className={classes} {...rest}>
      {children}
    </Component>
  );
}
