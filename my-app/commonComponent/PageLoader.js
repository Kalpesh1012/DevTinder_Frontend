export default function PageLoader({ label = "Loading" }) {
  return (
    <div className="flex flex-1 items-center justify-center" role="status">
      <div className="relative h-20 w-20">
        <span className="absolute inset-0 rounded-full bg-[#ff4b7a]/25 blur-2xl" />
        <span className="absolute inset-0 animate-spin rounded-full border-[3px] border-[#ff4b7a]/15 border-t-[#ff4b7a] [animation-duration:0.85s]" />
        <span className="absolute inset-1.75 animate-spin rounded-full border-[3px] border-transparent border-b-white/80 [animation-direction:reverse] [animation-duration:1.35s]" />
        <span className="absolute inset-0 flex items-center justify-center">
          <svg
            viewBox="0 0 24 24"
            className="h-6 w-6 text-[#ff4b7a]"
            aria-hidden="true"
            style={{ animation: "heart-beat 1.15s ease-in-out infinite" }}
          >
            <path
              d="M12 20.6 10.6 19.3C5.4 14.6 2 11.5 2 7.8 2 4.9 4.2 2.8 7 2.8c1.6 0 3.2.8 4.2 2 1-1.2 2.6-2 4.2-2 2.8 0 5 2.1 5 5 0 3.7-3.4 6.8-8.6 11.5L12 20.6Z"
              fill="currentColor"
            />
          </svg>
        </span>
      </div>
      <span className="sr-only">{label}</span>
    </div>
  );
}
