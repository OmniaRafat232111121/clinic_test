export function Logo({ className = "", light = false }: { className?: string; light?: boolean }) {
  return (
    <span dir="ltr" className={`inline-flex items-center gap-2 leading-none ${className}`}>
      <svg viewBox="0 0 32 32" className="h-[1.15em] w-[1.15em] shrink-0" aria-hidden="true">
        <rect width="32" height="32" fill="#5b46e0" />
        <path fill="#fff" d="M5 5h22v8H13v6h14v8H5V5z" />
      </svg>
      <span className={`font-bold tracking-tight [font-family:var(--font-latin)] ${light ? "text-white" : "text-black"}`}>Clinova</span>
    </span>
  );
}
