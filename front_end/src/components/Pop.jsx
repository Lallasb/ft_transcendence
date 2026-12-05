import { useEffect, useRef } from "react";

export default function Pop({ open, setOpen, label, badge = 0, icon, children, width = "w-72" }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const h = (event) => !ref.current?.contains(event.target) && setOpen(false);
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [open, setOpen]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label={label}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="relative grid cursor-pointer place-items-center"
      >
        {icon}
        {badge > 0 && (
          <span className="absolute -end-1.5 -top-1.5 grid h-3.5 min-w-3.5 place-items-center rounded-full bg-ink px-1 text-[8px] text-paper">{badge}</span>
        )}
      </button>
      {open && (
        <div className={`absolute end-0 top-8 z-30 ${width} rounded-lg border border-line bg-card p-3 text-[11px] text-ink shadow-lg`}>{children}</div>
      )}
    </div>
  );
}
