import { AdminForm } from "@/components/admin/AdminForm";
import { BilingualField } from "@/components/admin/Bilingual";
import { Panel } from "@/components/admin/ui";
import { Field } from "@/components/ui/Field";
import { minorToTaka } from "@/features/admin/form";
import { adminT } from "@/features/admin/lang";
import { saveContactAction, saveDeliveryAction, saveWalletsAction } from "@/features/content/admin/settings-actions";

type Value = Record<string, unknown>;
const number = (wallet: unknown): string => String((wallet as { number?: unknown } | undefined)?.number ?? "");

/** Delivery charge, payment numbers and contact details. Only the Owner sees these forms; the database refuses anyone else. */
export async function OwnerSettings({ delivery, wallets, contact }: { delivery: Value; wallets: Value; contact: Value }) {
  const { t } = await adminT("admin.settings");
  return (
    <>
      <Panel title={t("delivery")}>
        <AdminForm action={saveDeliveryAction}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Field name="charge" inputMode="decimal" label={t("charge")} defaultValue={minorToTaka(Number(delivery.charge_minor ?? 0))} required />
              <p className="mt-1 text-sm text-muted">{t("chargeHint")}</p>
            </div>
            <div>
              <Field name="free_threshold" inputMode="decimal" label={t("freeFrom")} defaultValue={minorToTaka(delivery.free_threshold_minor as number | null | undefined)} />
              <p className="mt-1 text-sm text-muted">{t("freeFromHint")}</p>
            </div>
          </div>
        </AdminForm>
      </Panel>
      <Panel title={t("wallets")}>
        <p className="mb-4 text-sm text-muted">{t("walletsHint")}</p>
        <AdminForm action={saveWalletsAction}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field name="bkash" inputMode="tel" label={t("bkashNumber")} defaultValue={number(wallets.bkash)} />
            <Field name="nagad" inputMode="tel" label={t("nagadNumber")} defaultValue={number(wallets.nagad)} />
          </div>
        </AdminForm>
      </Panel>
      <Panel title={t("contact")}>
        <p className="mb-4 text-sm text-muted">{t("contactHint")}</p>
        <AdminForm action={saveContactAction}>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field name="phone" inputMode="tel" label={t("phone")} defaultValue={String(contact.phone ?? "")} />
            <Field name="whatsapp" inputMode="tel" label="WhatsApp" defaultValue={String(contact.whatsapp ?? "")} />
            <Field name="email" type="email" label={t("email")} defaultValue={String(contact.email ?? "")} />
          </div>
          <BilingualField name="address" label={t("address")} values={contact} maxLength={200} />
          <BilingualField name="hours" label={t("hours")} values={contact} maxLength={100} />
          <Field name="facebook_url" label="Facebook" defaultValue={String(contact.facebook_url ?? "")} placeholder="https://" />
        </AdminForm>
      </Panel>
    </>
  );
}
