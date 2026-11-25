import type { Locale } from "@/i18n/locales";

// The 64 districts of Bangladesh. `value` is the English name and is what the
// order stores, so staff and couriers see one spelling; `bn` is for display on /bn.
export const DISTRICTS = [
  { value: "Bagerhat", bn: "বাগেরহাট" },
  { value: "Bandarban", bn: "বান্দরবান" },
  { value: "Barguna", bn: "বরগুনা" },
  { value: "Barishal", bn: "বরিশাল" },
  { value: "Bhola", bn: "ভোলা" },
  { value: "Bogura", bn: "বগুড়া" },
  { value: "Brahmanbaria", bn: "ব্রাহ্মণবাড়িয়া" },
  { value: "Chandpur", bn: "চাঁদপুর" },
  { value: "Chapai Nawabganj", bn: "চাঁপাইনবাবগঞ্জ" },
  { value: "Chattogram", bn: "চট্টগ্রাম" },
  { value: "Chuadanga", bn: "চুয়াডাঙ্গা" },
  { value: "Cox's Bazar", bn: "কক্সবাজার" },
  { value: "Cumilla", bn: "কুমিল্লা" },
  { value: "Dhaka", bn: "ঢাকা" },
  { value: "Dinajpur", bn: "দিনাজপুর" },
  { value: "Faridpur", bn: "ফরিদপুর" },
  { value: "Feni", bn: "ফেনী" },
  { value: "Gaibandha", bn: "গাইবান্ধা" },
  { value: "Gazipur", bn: "গাজীপুর" },
  { value: "Gopalganj", bn: "গোপালগঞ্জ" },
  { value: "Habiganj", bn: "হবিগঞ্জ" },
  { value: "Jamalpur", bn: "জামালপুর" },
  { value: "Jashore", bn: "যশোর" },
  { value: "Jhalokathi", bn: "ঝালকাঠি" },
  { value: "Jhenaidah", bn: "ঝিনাইদহ" },
  { value: "Joypurhat", bn: "জয়পুরহাট" },
  { value: "Khagrachhari", bn: "খাগড়াছড়ি" },
  { value: "Khulna", bn: "খুলনা" },
  { value: "Kishoreganj", bn: "কিশোরগঞ্জ" },
  { value: "Kurigram", bn: "কুড়িগ্রাম" },
  { value: "Kushtia", bn: "কুষ্টিয়া" },
  { value: "Lakshmipur", bn: "লক্ষ্মীপুর" },
  { value: "Lalmonirhat", bn: "লালমনিরহাট" },
  { value: "Madaripur", bn: "মাদারীপুর" },
  { value: "Magura", bn: "মাগুরা" },
  { value: "Manikganj", bn: "মানিকগঞ্জ" },
  { value: "Meherpur", bn: "মেহেরপুর" },
  { value: "Moulvibazar", bn: "মৌলভীবাজার" },
  { value: "Munshiganj", bn: "মুন্সিগঞ্জ" },
  { value: "Mymensingh", bn: "ময়মনসিংহ" },
  { value: "Naogaon", bn: "নওগাঁ" },
  { value: "Narail", bn: "নড়াইল" },
  { value: "Narayanganj", bn: "নারায়ণগঞ্জ" },
  { value: "Narsingdi", bn: "নরসিংদী" },
  { value: "Natore", bn: "নাটোর" },
  { value: "Netrokona", bn: "নেত্রকোনা" },
  { value: "Nilphamari", bn: "নীলফামারী" },
  { value: "Noakhali", bn: "নোয়াখালী" },
  { value: "Pabna", bn: "পাবনা" },
  { value: "Panchagarh", bn: "পঞ্চগড়" },
  { value: "Patuakhali", bn: "পটুয়াখালী" },
  { value: "Pirojpur", bn: "পিরোজপুর" },
  { value: "Rajbari", bn: "রাজবাড়ী" },
  { value: "Rajshahi", bn: "রাজশাহী" },
  { value: "Rangamati", bn: "রাঙ্গামাটি" },
  { value: "Rangpur", bn: "রংপুর" },
  { value: "Satkhira", bn: "সাতক্ষীরা" },
  { value: "Shariatpur", bn: "শরীয়তপুর" },
  { value: "Sherpur", bn: "শেরপুর" },
  { value: "Sirajganj", bn: "সিরাজগঞ্জ" },
  { value: "Sunamganj", bn: "সুনামগঞ্জ" },
  { value: "Sylhet", bn: "সিলেট" },
  { value: "Tangail", bn: "টাঙ্গাইল" },
  { value: "Thakurgaon", bn: "ঠাকুরগাঁও" },
] as const;

export type DistrictValue = (typeof DISTRICTS)[number]["value"];

export const isDistrict = (value: unknown): value is DistrictValue =>
  typeof value === "string" && DISTRICTS.some((d) => d.value === value);

/** Name of a stored district in the page language (falls back to the stored value). */
export function districtLabel(value: string, locale: Locale): string {
  const found = DISTRICTS.find((d) => d.value === value);
  return found ? (locale === "bn" ? found.bn : found.value) : value;
}

/** Options for the district select, sorted by the displayed name. */
export function districtOptions(locale: Locale): { value: string; label: string }[] {
  return DISTRICTS.map((d) => ({ value: d.value, label: locale === "bn" ? d.bn : d.value })).sort((a, b) =>
    a.label.localeCompare(b.label, locale === "bn" ? "bn" : "en"),
  );
}
