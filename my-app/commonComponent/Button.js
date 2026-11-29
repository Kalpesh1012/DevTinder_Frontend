const variants = {
  primary: "bg-[#ff4b7a] text-white hover:bg-[#ff5d88] active:bg-[#f23b6c]",
  outline:
    "border border-white/15 bg-transparent text-white hover:bg-white/5 active:bg-white/10",
};

export default function Button({
  children,
  variant = "primary",
  className = "",
  type = "button",
  ...props
}) {
  return (
    <button
      type={type}
      className={`h-12 w-full rounded-xl px-4 text-sm font-semibold transition ${variants[variant] ?? variants.primary} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
