const KEY = "continue-watching";
const MAX = 12;

export interface ContinueEntry {
  slug: string;
  titleRu: string;
  posterUrl?: string;
  ageRating?: number | null;
  episode: number;
  ts: number;
}

export function readContinue(): ContinueEntry[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter((entry): entry is ContinueEntry => {
        if (!entry || typeof entry !== "object") return false;
        const value = entry as Partial<ContinueEntry>;
        return (
          typeof value.slug === "string" &&
          value.slug.trim().length > 0 &&
          typeof value.titleRu === "string" &&
          typeof value.episode === "number" &&
          Number.isFinite(value.episode) &&
          value.episode > 0 &&
          (value.ts === undefined || (typeof value.ts === "number" && Number.isFinite(value.ts))) &&
          (value.posterUrl === undefined || typeof value.posterUrl === "string") &&
          (value.ageRating === undefined || value.ageRating === null ||
            (typeof value.ageRating === "number" && Number.isFinite(value.ageRating)))
        );
      })
      .map((entry) => ({ ...entry, ts: Number.isFinite(entry.ts) ? entry.ts : 0 }))
      .sort((a, b) => b.ts - a.ts)
      .slice(0, MAX);
  } catch {
    // localStorage может быть недоступен или содержать повреждённый JSON.
    return [];
  }
}

function write(list: ContinueEntry[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list.slice(0, MAX)));
  } catch {
    // localStorage недоступен — «продолжить» просто не запомнится.
  }
}

export function saveContinue(entry: Omit<ContinueEntry, "ts">) {
  const rest = readContinue().filter((e) => e.slug !== entry.slug);
  write([{ ...entry, ts: Date.now() }, ...rest]);
}

export function removeContinue(slug: string) {
  write(readContinue().filter((e) => e.slug !== slug));
}
