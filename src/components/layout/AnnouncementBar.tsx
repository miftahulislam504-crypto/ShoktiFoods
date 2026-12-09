/** Thin strip above the header, on large screens only (phones keep the space for the shop). Text is edited in the admin panel (site_settings "announcement"). */
export function AnnouncementBar({ text }: { text: string }) {
  return <div className="hidden sf-announce bg-primary-dark px-3 py-2 text-center text-[13px] font-medium leading-5 text-white lg:block">{text}</div>;
}
