// Badge that sits on a photo (uppercase labels are for badges only).
export default function TypeBadge({ children }) {
  return <span className="inline-flex h-7 items-center rounded-chip bg-white px-3 text-[13px] leading-none font-semibold tracking-[1.5px] text-blue-deep uppercase">{children}</span>;
}
