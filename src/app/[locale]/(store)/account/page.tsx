import type { Metadata } from "next";
import type { ReactNode } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ChevronRightIcon } from "@/components/layout/Icons";
import { LanguageChoice } from "@/components/layout/LanguageChoice";
import { listPublishedPages } from "@/features/content/pages";
import { signOutAction } from "@/features/auth/sign-out";
import { Link } from "@/i18n/navigation";
import { isLocale } from "@/i18n/locales";
import { getCurrentUser } from "@/lib/auth/session";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "account" });
  return { title: t("title"), robots: { index: false, follow: false } };
}

const button = "inline-flex min-h-12 w-full items-center justify-center rounded-control border px-5 font-medium transition-colors";

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="mb-2 px-1 text-sm font-semibold text-muted">{title}</h2>
      {children}
    </section>
  );
}

function Row({ href, children }: { href: string; children: ReactNode }) {
  return (
    <li>
      <Link href={href} className="flex min-h-12 items-center justify-between gap-3 px-4 py-3 text-base text-heading transition-colors hover:bg-surface-muted hover:text-primary">
        {children}
        <ChevronRightIcon className="h-5 w-5 shrink-0 text-muted" />
      </Link>
    </li>
  );
}

/** The phone Account screen: sign in or out, my orders, wishlist, track order, language and the help pages, all in one place. */
export default async function AccountPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) return null;
  setRequestLocale(locale);

  const [user, t, nav, common, pages] = await Promise.all([
    getCurrentUser(),
    getTranslations("account"),
    getTranslations("nav"),
    getTranslations("common"),
    listPublishedPages(locale),
  ]);
  const about = pages.find((p) => p.slug === "about");

  return (
    <div className="sf-container max-w-xl pb-16 pt-6 lg:pt-10">
      <h1 className="text-[28px] font-semibold leading-10 tracking-tight text-heading lg:text-[36px]">{t("title")}</h1>

      <section className="sf-hero mt-5 rounded-card border border-line p-5">
        {user ? (
          <p className="break-all text-base text-heading">{t("signedInAs", { email: user.email ?? "" })}</p>
        ) : (
          <>
            <h2 className="text-lg font-semibold text-heading">{t("guestTitle")}</h2>
            <p className="mt-1">{t("guestHint")}</p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <Link href="/auth/sign-in" className={`${button} border-primary bg-primary text-white hover:bg-primary-dark`}>{common("signIn")}</Link>
              <Link href="/auth/sign-up" className={`${button} border-primary bg-white text-primary hover:bg-soft`}>{common("signUp")}</Link>
            </div>
          </>
        )}
      </section>

      <Group title={t("myActivity")}>
        <ul className="sf-surface divide-y divide-line overflow-hidden">
          {user ? <Row href="/account/orders">{common("orders")}</Row> : null}
          <Row href="/wishlist">{nav("wishlist")}</Row>
          <Row href="/track-order">{nav("trackOrder")}</Row>
        </ul>
      </Group>

      <Group title={t("settings")}>
        <p className="mb-3 px-1 text-[15px]">{t("languageHint")}</p>
        <LanguageChoice />
      </Group>

      <Group title={t("help")}>
        <ul className="sf-surface divide-y divide-line overflow-hidden">
          {about ? <Row href="/pages/about">{nav("about")}</Row> : null}
          <Row href="/contact">{nav("contact")}</Row>
          {pages.filter((p) => p.slug !== "about").map((p) => <Row key={p.slug} href={`/pages/${p.slug}`}>{p.title}</Row>)}
        </ul>
      </Group>

      {user ? (
        <form action={signOutAction} className="mt-8">
          <button type="submit" className={`${button} border-primary bg-white text-primary hover:bg-soft`}>{t("signOut")}</button>
        </form>
      ) : null}
    </div>
  );
}
