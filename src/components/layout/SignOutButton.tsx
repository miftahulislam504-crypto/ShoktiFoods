import { getTranslations } from "next-intl/server";
import { signOutAction } from "@/features/auth/sign-out";

export async function SignOutButton() {
  const t = await getTranslations("common");
  return (
    <form action={signOutAction}>
      <button type="submit" className="inline-flex min-h-11 items-center px-2 text-sm font-medium text-heading hover:text-primary">
        {t("signOut")}
      </button>
    </form>
  );
}
