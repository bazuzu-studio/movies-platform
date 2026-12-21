"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  Search as SearchIcon,
  X,
  Inbox,
  Film,
  Clapperboard,
  SlidersHorizontal,
  AlertCircle,
} from "lucide-react";

import { EmptyState } from "@/shared/ui/States";
import { ContentGrid } from "@/features/media/ui/ContentGrid";
import { useDebouncedValue } from "@/shared/hooks/useDebouncedValue";
import type { ContentItem } from "@/shared/lib/types";

type ContentType = "all" | "movie" | "series";
type SortOrder = "newest" | "popular" | "alphabetical";

interface SearchApiResponse {
  items: ContentItem[];
  totalDocs: number;
}

async function fetchSearch(
  query: string,
  type: ContentType,
  sort: SortOrder,
  signal?: AbortSignal,
): Promise<SearchApiResponse> {
  const params = new URLSearchParams({
    search: query,
    limit: "50",
    sort,
  });

  if (type !== "all") params.set("type", type);

  const response = await fetch(`/api/content?${params.toString()}`, { signal });
  if (!response.ok) {
    throw new Error("Не удалось выполнить поиск. Попробуйте ещё раз.");
  }

  return (await response.json()) as SearchApiResponse;
}

const TYPE_OPTIONS: { value: ContentType; label: string; icon: typeof Film }[] = [
  { value: "all", label: "Всё", icon: SlidersHorizontal },
  { value: "movie", label: "Фильмы", icon: Film },
  { value: "series", label: "Сериалы", icon: Clapperboard },
];

const SORT_OPTIONS: { value: SortOrder; label: string }[] = [
  { value: "newest", label: "Сначала новые" },
  { value: "popular", label: "Популярные" },
  { value: "alphabetical", label: "По названию" },
];

export function SearchClient({ initialQuery }: { initialQuery: string }) {
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(initialQuery);
  const [type, setType] = useState<ContentType>("all");
  const [sort, setSort] = useState<SortOrder>("newest");
  const debouncedQuery = useDebouncedValue(query, 350);
  const normalizedQuery = debouncedQuery.trim();

  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString());

    if (normalizedQuery) params.set("q", normalizedQuery);
    else params.delete("q");

    if (type === "all") params.delete("type");
    else params.set("type", type);

    if (sort === "newest") params.delete("sort");
    else params.set("sort", sort);

    const qs = params.toString();
    window.history.replaceState(null, "", qs ? `/search?${qs}` : "/search");
  }, [normalizedQuery, type, sort, searchParams]);

  const {
    data,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["search-content", normalizedQuery, type, sort],
    queryFn: ({ signal }) => fetchSearch(normalizedQuery, type, sort, signal),
    enabled: normalizedQuery.length > 0,
    staleTime: 30_000,
    placeholderData: (previousData) => previousData,
  });

  const results = useMemo(() => data?.items ?? [], [data]);
  const isWaitingForInput = query.trim() !== normalizedQuery;
  const showLoading = normalizedQuery.length > 0 && (isLoading || (isFetching && isWaitingForInput));

  return (
    <main className="mx-auto max-w-[1400px] px-4 pb-12 pt-24 sm:px-6 lg:px-8">
      <div className="mb-7">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#EF777B]">
          Коллекция
        </p>
        <h1 className="text-3xl font-black tracking-tight text-white sm:text-4xl">
          Поиск фильмов и сериалов
        </h1>
        <p className="mt-2 text-sm text-[#8E8E98]">
          Найдите, что посмотреть сегодня
        </p>
      </div>

      <div className="relative mb-5">
        <SearchIcon
          aria-hidden="true"
          className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#8E8E98]"
        />
        <input
          autoFocus
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Escape") setQuery("");
          }}
          placeholder="Название, фильм или сериал..."
          aria-label="Поиск по названию"
          aria-describedby="search-hint"
          className="w-full rounded-2xl border border-white/10 bg-white/[0.045] py-4 pl-12 pr-12 text-base text-white outline-none transition placeholder:text-[#777780] hover:border-white/15 focus:border-[#EF4A4F]/60 focus:ring-2 focus:ring-[#EF4A4F]/15"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Очистить поиск"
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-2 text-[#8E8E98] transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EF4A4F]"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
      <p id="search-hint" className="mb-6 text-xs text-[#777780]">
        Нажмите Esc, чтобы очистить строку поиска
      </p>

      <div className="mb-7 flex flex-col gap-4 border-b border-white/[0.08] pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2" aria-label="Тип контента">
          {TYPE_OPTIONS.map(({ value, label, icon: Icon }) => {
            const active = type === value;
            return (
              <button
                key={value}
                type="button"
                onClick={() => setType(value)}
                aria-pressed={active}
                className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
                  active
                    ? "border-[#EF4A4F]/40 bg-[#EF4A4F]/12 text-white"
                    : "border-white/[0.08] bg-white/[0.025] text-[#A1A1AA] hover:border-white/20 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            );
          })}
        </div>

        <label className="flex items-center gap-3 text-sm text-[#8E8E98]">
          <span className="whitespace-nowrap">Сортировка</span>
          <select
            value={sort}
            onChange={(event) => setSort(event.target.value as SortOrder)}
            className="min-w-40 rounded-xl border border-white/10 bg-[#151518] px-3 py-2.5 text-sm text-white outline-none transition focus:border-[#EF4A4F]/60"
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {!normalizedQuery ? (
        <div className="flex min-h-64 flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-white/10 bg-white/[0.015] px-6 py-14 text-center">
          <div className="rounded-2xl bg-white/[0.05] p-4">
            <SearchIcon className="h-8 w-8 text-[#8E8E98]" />
          </div>
          <p className="font-semibold text-white">Что будем смотреть?</p>
          <p className="max-w-sm text-sm text-[#8E8E98]">
            Введите название — покажем подходящие фильмы и сериалы.
          </p>
        </div>
      ) : isError ? (
        <div
          role="alert"
          className="flex flex-col items-center gap-3 rounded-2xl border border-red-400/20 bg-red-400/[0.06] px-6 py-12 text-center"
        >
          <AlertCircle className="h-8 w-8 text-[#EF777B]" />
          <p className="font-semibold text-white">Не получилось загрузить результаты</p>
          <p className="text-sm text-[#8E8E98]">Проверьте соединение и попробуйте ещё раз.</p>
          <button
            type="button"
            onClick={() => void refetch()}
            className="rounded-xl bg-[#EF4A4F] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#d83d43] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EF777B]"
          >
            Повторить поиск
          </button>
        </div>
      ) : showLoading ? (
        <p role="status" className="py-8 text-sm text-[#8E8E98]">
          Ищем подходящие варианты…
        </p>
      ) : (
        <>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-[#8E8E98]" aria-live="polite">
              По запросу <span className="font-semibold text-white">«{normalizedQuery}»</span>
              {" "}найдено:{" "}
              <span className="font-semibold text-white tabular-nums">
                {data?.totalDocs ?? results.length}
              </span>
            </p>
            {isFetching && (
              <span className="text-xs text-[#8E8E98]" role="status">
                Обновляем…
              </span>
            )}
          </div>

          {results.length === 0 ? (
            <EmptyState
              icon={Inbox}
              title="Ничего не найдено"
              subtitle="Попробуйте другое название или выберите другой тип контента"
            />
          ) : (
            <ContentGrid items={results} />
          )}
        </>
      )}
    </main>
  );
}
