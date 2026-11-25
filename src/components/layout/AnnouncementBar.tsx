/** Thin strip above the header. Text is edited in the admin panel (site_settings "announcement"). */
export function AnnouncementBar({ text }: { text: string }) {
  return <div className="bg-primary px-3 py-1.5 text-center text-[13px] leading-5 text-white">{text}</div>;
}
