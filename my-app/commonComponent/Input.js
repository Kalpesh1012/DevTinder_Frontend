export default function Input({ label, id, name, className = "", ...props }) {
  const inputId = id || name;

  return (
    <div className="flex flex-col gap-2">
      {label ? (
        <label htmlFor={inputId} className="text-sm text-[#d2cedc]">
          {label}
        </label>
      ) : null}
      <input
        id={inputId}
        name={name}
        className={`h-12 w-full rounded-xl border border-white/10 bg-[#1b1830] px-4 text-sm text-white outline-none transition placeholder:text-[#8d89a0] focus:border-[#ff4b7a] focus:ring-2 focus:ring-[#ff4b7a]/25 ${className}`}
        {...props}
      />
    </div>
  );
}
