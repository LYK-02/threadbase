export function Card({
  as: Component = 'article',
  bordered = false,
  className = '',
  children,
  ...rest
}) {
  const classes = ['card', bordered ? 'card--bordered' : '', className].filter(Boolean).join(' ');

  return (
    <Component className={classes} {...rest}>
      {children}
    </Component>
  );
}
