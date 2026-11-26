/** Thin strip above the header, on large screens only (phones keep the space for the shop). Text is edited in the admin panel (site_settings "announcement"). */
export function AnnouncementBar({ text }: { text: string }) {
  return <div className="hidden bg-primary px-3 py-1.5 text-center text-[13px] leading-5 text-white lg:block">{text}</div>;
}
