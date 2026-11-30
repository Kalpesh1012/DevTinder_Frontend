export default function Select({
  label,
  id,
  name,
  options = [],
  placeholder = "Select",
  className = "",
  value,
  ...props
}) {
  const selectId = id || name;
  const control = value === undefined ? { defaultValue: "" } : { value };

  return (
    <div className="flex flex-col gap-2">
      {label ? (
        <label htmlFor={selectId} className="text-sm text-[#d2cedc]">
          {label}
        </label>
      ) : null}
      <div className="relative">
        <select
          id={selectId}
          name={name}
          className={`h-12 w-full appearance-none rounded-xl border border-white/10 bg-[#1b1830] px-4 pr-10 text-sm text-white outline-none transition focus:border-[#ff4b7a] focus:ring-2 focus:ring-[#ff4b7a]/25 ${className}`}
          {...control}
          {...props}
        >
          {placeholder ? (
            <option value="" disabled>
              {placeholder}
            </option>
          ) : null}
          {options.map((option) => {
            const value = typeof option === "string" ? option : option.value;
            const text = typeof option === "string" ? option : option.label;

            return (
              <option key={value} value={value}>
                {text}
              </option>
            );
          })}
        </select>
        <svg
          viewBox="0 0 20 20"
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#a39eb4]"
        >
          <path
            d="M5.5 7.5 10 12l4.5-4.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
}
