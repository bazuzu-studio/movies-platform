import type { NextRequest } from "next/server";

/**
 * Проверяет, что браузерный запрос пришёл с текущего origin.
 * Sec-Fetch-Site защищён браузером от подмены JS; Origin служит fallback
 * для клиентов/браузеров без Fetch Metadata. Запросы без обоих заголовков
 * не считаем same-origin для публичных POST-эндпоинтов.
 */
export function isSameOriginRequest(request: NextRequest): boolean {
  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite && fetchSite !== "same-origin") return false;

  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");

  if (origin) {
    try {
      const parsedOrigin = new URL(origin);
      if (!host || parsedOrigin.host.toLowerCase() !== host.toLowerCase()) return false;
    } catch {
      return false;
    }
  }

  // Если присутствует хотя бы один механизм проверки, он должен пройти.
  return fetchSite === "same-origin" || Boolean(origin);
}
