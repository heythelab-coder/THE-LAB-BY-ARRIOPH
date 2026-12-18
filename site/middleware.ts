import { NextResponse, type NextRequest } from "next/server";
import { locales, defaultLocale } from "./content/dictionary";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const hasLocale = locales.some(
    (locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`),
  );
  if (hasLocale) return NextResponse.next();

  const url = request.nextUrl.clone();
  // La version francaise n'existe plus : ses anciens liens menent a la meme page en anglais.
  const french = pathname === "/fr" || pathname.startsWith("/fr/");
  const path = french ? pathname.slice(3) : pathname === "/" ? "" : pathname;
  url.pathname = `/${defaultLocale}${path}`;
  return NextResponse.redirect(url, french ? 308 : 307);
}

export const config = {
  // Les fichiers de `public` ont tous un point dans leur nom : inutile de les nommer.
  matcher: ["/((?!_next|.*\\..*).*)"],
};
