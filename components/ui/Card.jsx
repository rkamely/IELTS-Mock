export function Card({
  as: Element = "div",
  className = "",
  children,
  ...props
}) {
  return (
    <Element
      className={`rounded-panel border border-line bg-white ${className}`}
      {...props}
    >
      {children}
    </Element>
  );
}
