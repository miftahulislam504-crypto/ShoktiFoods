import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { SignInForm } from "@/components/auth/SignInForm";
import { Link } from "@/i18n/navigation";
import { safeNextPath } from "@/lib/safe-redirect";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ next?: string; error?: string }>;
};

export async function generateMetadata({ params }: Pick<Props, "params">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "auth" });
  return { title: t("signIn.title") };
}

export default async function SignInPage({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const { next, error } = await searchParams;
  const t = await getTranslations("auth");
  const safeNext = safeNextPath(next, "");

  return (
    <>
      <h1 className="mb-6 text-2xl font-semibold text-heading">{t("signIn.title")}</h1>
      {error === "link" ? (
        <p role="alert" className="mb-4 text-sm text-error">{t("errors.linkExpired")}</p>
      ) : null}
      <SignInForm next={safeNext || undefined} />
      <p className="mt-6 space-y-2 text-sm">
        <Link href="/auth/forgot-password" className="block text-primary underline">{t("signIn.forgot")}</Link>
        <Link href="/auth/sign-up" className="block text-primary underline">{t("signIn.noAccount")}</Link>
      </p>
    </>
  );
}
