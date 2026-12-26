const field =
  "min-w-0 rounded-lg border border-line bg-white text-ink transition-colors outline-none focus:border-brand focus:ring-2 focus:ring-brand/20 disabled:opacity-50";
const sizes = {
  default: "px-3 py-2.5 text-sm",
  compact: "px-2 py-1.5 text-sm",
};

export function Input({ className = "", size = "default", ...props }) {
  return (
    <input className={`${field} ${sizes[size]} ${className}`} {...props} />
  );
}
export function Select({
  className = "",
  size = "default",
  children,
  ...props
}) {
  return (
    <select className={`${field} ${sizes[size]} ${className}`} {...props}>
      {children}
    </select>
  );
}
export function Textarea({ className = "", size = "default", ...props }) {
  return (
    <textarea className={`${field} ${sizes[size]} ${className}`} {...props} />
  );
}
export function Radio({ className = "", ...props }) {
  return (
    <input
      type="radio"
      className={`size-[17px] shrink-0 accent-brand ${className}`}
      {...props}
    />
  );
}
export function Checkbox({ className = "", ...props }) {
  return (
    <input
      type="checkbox"
      className={`size-[17px] shrink-0 accent-brand ${className}`}
      {...props}
    />
  );
}
