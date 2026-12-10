import { useEffect } from "react";
import type { GalleryItem } from "../data/gallery";
import { getCachedCaption, useCaptionStoreVersion } from "../lib/captionStore";
import { countFor, type CountsMap } from "../hooks/usePhotoStats";
import { HeartMark } from "./HeartMark";

type StatsPageProps = {
  items: GalleryItem[];
  counts: CountsMap;
  loading?: boolean;
  onSelect: (item: GalleryItem) => void;
  onReloadCounts?: () => void;
};

export function StatsPage({
  items,
  counts,
  loading = false,
  onSelect,
  onReloadCounts,
}: StatsPageProps) {
  useCaptionStoreVersion();

  useEffect(() => {
    onReloadCounts?.();
  }, [onReloadCounts]);

  const ranked = items.map((item) => ({
    item,
    hearts: countFor(counts, item.id).hearts,
    views: countFor(counts, item.id).views,
  }));

  const topHearts = [...ranked]
    .filter((row) => row.hearts > 0)
    .sort((a, b) => b.hearts - a.hearts || b.views - a.views)
    .slice(0, 10);
  const topViews = [...ranked]
    .filter((row) => row.views > 0)
    .sort((a, b) => b.views - a.views || b.hearts - a.hearts)
    .slice(0, 10);

  const waiting = loading;

  return (
    <section className="bg-transparent">
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-5 sm:py-16 lg:px-8">
        <p className="page-eyebrow">THỐNG KÊ</p>
        <h1 className="font-display mt-3 text-3xl text-ink sm:text-5xl">Ảnh được thương nhiều</h1>
        <p className="mt-3 font-serif text-lg leading-7 text-ink-soft">
          Mười món được thả tim nhiều nhất, và mười món được xem nhiều nhất.
        </p>

        <RankList
          heading="Nhiều tim nhất"
          rows={topHearts}
          valueKey="hearts"
          waiting={waiting}
          onSelect={onSelect}
        />
        <RankList
          heading="Nhiều lượt xem nhất"
          rows={topViews}
          valueKey="views"
          waiting={waiting}
          onSelect={onSelect}
        />
      </div>
    </section>
  );
}

function RankList({
  heading,
  rows,
  valueKey,
  waiting = false,
  onSelect,
}: {
  heading: string;
  rows: { item: GalleryItem; hearts: number; views: number }[];
  valueKey: "hearts" | "views";
  waiting?: boolean;
  onSelect: (item: GalleryItem) => void;
}) {
  return (
    <div className="stats-panel mt-8 px-4 py-5 sm:px-6">
      <p className="font-serif text-sm text-ink-soft">{heading}</p>
      {waiting ? (
        <div className="mt-4 space-y-3">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="flex items-center gap-3">
              <div className="h-4 w-6 rounded bg-sand" />
              <div className="h-14 w-14 rounded-xl bg-sand" />
              <div className="h-4 flex-1 rounded bg-sand-deep/70" />
            </div>
          ))}
        </div>
      ) : rows.length === 0 ? (
        <p className="mt-4 font-serif text-ink-soft">
          {valueKey === "hearts" ? "Chưa có tim nào. Bấm trái tim trên ảnh nhé." : "Chưa có lượt xem nào."}
        </p>
      ) : (
        <ol className="mt-4 divide-y divide-[#f0e0c4]/90">
          {rows.map((row, index) => {
            const title = getCachedCaption(row.item.id)?.title ?? row.item.title;
            const value = row[valueKey];
            return (
              <li key={row.item.id}>
                <button
                  type="button"
                  onClick={() => onSelect(row.item)}
                  className="flex w-full items-center gap-3 py-3.5 text-left transition hover:bg-[#fff8ef]/70"
                >
                  <span className="w-6 shrink-0 font-serif text-sm text-ink-soft">{index + 1}</span>
                  <span className="stats-thumb h-14 w-14 shrink-0 overflow-hidden rounded-xl">
                    <img src={row.item.image} alt="" className="h-full w-full object-cover" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="font-display block truncate text-[17px] text-ink">{title}</span>
                  </span>
                  <span className="flex shrink-0 items-center gap-1 font-serif text-sm text-ink-soft">
                    {valueKey === "hearts" ? <HeartMark className="h-4 w-4" filled /> : null}
                    <span className="tabular-nums">{value}</span>
                    {valueKey === "views" ? <span className="text-ink-soft/80">xem</span> : null}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
