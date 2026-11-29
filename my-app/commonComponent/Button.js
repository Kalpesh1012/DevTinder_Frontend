import Link from "next/link";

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
  href,
  ...props
}) {
  const classes = `inline-flex h-12 w-full items-center justify-center rounded-xl px-4 text-sm font-semibold transition ${variants[variant] ?? variants.primary} ${className}`;

  if (href) {
    return (
      <Link href={href} className={classes} {...props}>
        {children}
      </Link>
    );
  }

  return (
    <button type={type} className={classes} {...props}>
      {children}
    </button>
  );
}
