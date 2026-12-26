const variants = {
  neutral: "bg-slate-100 text-slate-600",
  brand: "bg-brand-soft text-brand",
  danger: "bg-danger-soft text-danger",
  warning: "bg-amber-50 text-amber-800",
};
export function Badge({
  variant = "neutral",
  className = "",
  children,
  ...props
}) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-semibold ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
}
