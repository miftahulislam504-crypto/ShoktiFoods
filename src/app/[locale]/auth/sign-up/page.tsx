import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { SignUpForm } from "@/components/auth/SignUpForm";
import { Link } from "@/i18n/navigation";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Pick<Props, "params">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "auth" });
  return { title: t("signUp.title") };
}

export default async function SignUpPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("auth");

  return (
    <>
      <h1 className="mb-6 text-2xl font-semibold text-heading">{t("signUp.title")}</h1>
      <SignUpForm />
      <p className="mt-6 text-sm">
        <Link href="/auth/sign-in" className="text-primary underline">{t("signUp.haveAccount")}</Link>
      </p>
    </>
  );
}
