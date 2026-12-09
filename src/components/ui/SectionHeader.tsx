import { Link } from "@/i18n/navigation";
import { ChevronRightIcon } from "@/components/layout/Icons";

/** Left-aligned section title with an optional "view all" link on the right, shared by the home sections. */
export function SectionHeader({ id, title, href, linkLabel }: { id: string; title: string; href?: string; linkLabel?: string }) {
  return (
    <div className="reveal mb-5 flex items-end justify-between gap-4 lg:mb-7">
      <h2 id={id} className="sf-title text-[22px] font-semibold leading-8 tracking-tight text-heading lg:text-[30px] lg:leading-10">{title}</h2>
      {href && linkLabel ? (
        <Link href={href} className="group inline-flex min-h-11 shrink-0 items-center gap-1 text-sm font-medium text-primary lg:text-[15px]">
          <span className="underline-offset-4 group-hover:underline">{linkLabel}</span>
          <ChevronRightIcon className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
        </Link>
      ) : null}
    </div>
  );
}
