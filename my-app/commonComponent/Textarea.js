export default function Textarea({ label, id, name, className = "", ...props }) {
  const inputId = id || name;

  return (
    <div className="flex flex-col gap-2">
      {label ? (
        <label htmlFor={inputId} className="text-sm text-[#d2cedc]">
          {label}
        </label>
      ) : null}
      <textarea
        id={inputId}
        name={name}
        className={`min-h-28 w-full resize-none rounded-xl border border-white/10 bg-[#1b1830] px-4 py-3 text-sm text-white outline-none transition placeholder:text-[#8d89a0] focus:border-[#ff4b7a] focus:ring-2 focus:ring-[#ff4b7a]/25 ${className}`}
        {...props}
      />
    </div>
  );
}
