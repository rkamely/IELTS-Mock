const variants = {
  primary: "border-brand bg-brand text-white hover:bg-brand-hover",
  secondary: "border-line bg-white text-slate-700 hover:bg-paper",
  ghost:
    "border-transparent bg-transparent text-muted hover:bg-brand-soft hover:text-brand",
};

const sizes = {
  default: "gap-2 px-4 py-3 text-[13px]",
  sm: "gap-2 px-3 py-2.5 text-xs",
  icon: "aspect-square gap-0 p-2 text-[13px]",
};

export function Button({
  variant = "primary",
  size = "default",
  className = "",
  align = "center",
  type = "button",
  children,
  ...props
}) {
  return (
    <button
      type={type}
      data-ui="button"
      data-variant={variant}
      className={`inline-flex shrink-0 items-center ${align === "between" ? "justify-between" : "justify-center"} whitespace-nowrap rounded-[9px] border font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
