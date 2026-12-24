import ProfiledHome from "@/components/ProfiledHome";
import { getDictionary, resolveLocale } from "@/content/dictionary";

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const locale = resolveLocale(lang);
  const dict = getDictionary(locale);

  return <ProfiledHome dict={dict} locale={locale} />;
}
