export function Card({
  as: Component = 'article',
  bordered = false,
  interactive = false,
  className = '',
  children,
  ...rest
}) {
  const classes = [
    'card',
    bordered ? 'card--bordered' : '',
    interactive ? 'card--interactive' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Component className={classes} {...rest}>
      {children}
    </Component>
  );
}
