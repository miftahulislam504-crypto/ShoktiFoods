import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";
import { Link } from "@/i18n/navigation";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Pick<Props, "params">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "auth" });
  return { title: t("forgot.title") };
}

export default async function ForgotPasswordPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("auth");

  return (
    <>
      <h1 className="mb-2 text-2xl font-semibold text-heading">{t("forgot.title")}</h1>
      <p className="mb-6 text-sm">{t("forgot.intro")}</p>
      <ForgotPasswordForm />
      <p className="mt-6 text-sm">
        <Link href="/auth/sign-in" className="text-primary underline">{t("forgot.back")}</Link>
      </p>
    </>
  );
}
