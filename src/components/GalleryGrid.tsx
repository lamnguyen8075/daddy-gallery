import type { GalleryItem } from "../data/gallery";
import { getCachedCaption, useCaptionStoreVersion } from "../lib/captionStore";
import { useColumnCount } from "../hooks/useColumnCount";
import { countFor, type CountsMap } from "../hooks/usePhotoStats";
import { HeartMark } from "./HeartMark";

type GalleryGridProps = {
  items: GalleryItem[];
  counts?: CountsMap;
  onSelect: (item: GalleryItem) => void;
  onHeart?: (id: string) => void;
  heading?: string;
  loading?: boolean;
  error?: string | null;
};

const tilts = ["-1.1deg", "0.8deg", "-0.6deg", "1.2deg", "0.4deg", "-0.9deg"] as const;

export function GalleryGrid({
  items,
  counts = {},
  onSelect,
  onHeart,
  heading,
  loading = false,
  error = null,
}: GalleryGridProps) {
  useCaptionStoreVersion();
  const columnCount = useColumnCount();
  const columns = splitIntoColumns(items, columnCount);

  return (
    <section id="gallery" className="gallery-pattern bg-transparent">
      <div className="mx-auto max-w-[1240px] px-4 pb-28 pt-4 sm:px-5 sm:pb-16 sm:pt-8 lg:px-8">
        {heading ? (
          <div className="mb-6 sm:mb-8">
            <p className="page-eyebrow">PHÒNG TRANH</p>
            <h2 className="font-display mt-2 text-3xl text-ink sm:text-4xl">{heading}</h2>
          </div>
        ) : null}

        {error ? (
          <p className="py-16 text-center font-serif text-xl italic text-ink-soft">{error}</p>
        ) : loading ? (
          <div className="flex gap-3 sm:gap-4">
            {Array.from({ length: columnCount }, (_, columnIndex) => (
              <div key={columnIndex} className="flex min-w-0 flex-1 flex-col gap-4 sm:gap-5">
                <div className="photo-tile overflow-hidden" data-rainbow={columnIndex % 6}>
                  <div className="aspect-[3/4] bg-sand-deep/50" />
                  <div className="space-y-2 px-3 py-3">
                    <div className="h-3 w-4/5 rounded bg-sand-deep/70" />
                    <div className="h-2.5 w-1/3 rounded bg-sand" />
                  </div>
                </div>
                <div className="photo-tile overflow-hidden" data-rainbow={(columnIndex + 2) % 6}>
                  <div className="aspect-[3/4] bg-sand-deep/40" />
                  <div className="space-y-2 px-3 py-3">
                    <div className="h-3 w-3/5 rounded bg-sand-deep/70" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <p className="py-16 text-center font-serif text-xl italic text-ink-soft">
            Chưa có ảnh trong phòng tranh.
          </p>
        ) : (
          <div className="flex gap-3 sm:gap-4 lg:gap-5">
            {columns.map((column, columnIndex) => (
              <div key={columnIndex} className="flex min-w-0 flex-1 flex-col gap-5 sm:gap-6">
                {column.map((item, itemIndex) => {
                  const hearts = countFor(counts, item.id).hearts;
                  const caption = getCachedCaption(item.id);
                  const title = caption?.title ?? item.title;
                  const delay = Math.min(columnIndex * 40 + itemIndex * 55, 420);
                  const styleIndex = (columnIndex * 3 + itemIndex * 2) % 6;
                  const tilt = tilts[styleIndex];

                  return (
                    <article
                      key={item.id}
                      className="photo-tile photo-tile-enter group relative"
                      data-rainbow={styleIndex}
                      style={{
                        animationDelay: `${delay}ms`,
                        ["--tile-tilt" as string]: tilt,
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => onSelect(item)}
                        className="block w-full text-left"
                        aria-label={title}
                      >
                        <span className="photo-tile-frame relative block aspect-[3/4] overflow-hidden">
                          <img
                            src={item.image}
                            alt={title}
                            loading="lazy"
                            className="photo-tile-image absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                          />
                        </span>
                        <span className="photo-tile-caption flex h-[4.5rem] flex-col justify-center px-3 sm:h-[4.75rem] sm:px-3.5">
                          <span className="font-display line-clamp-2 text-[15px] leading-snug text-ink sm:text-[16px]">
                            {title}
                          </span>
                          {item.year ? (
                            <span className="mt-1 block font-serif text-[12px] tracking-wide text-ink-soft">
                              {item.year}
                            </span>
                          ) : null}
                        </span>
                      </button>

                      {onHeart ? (
                        <button
                          type="button"
                          onClick={() => onHeart(item.id)}
                          className={`heart-pill absolute right-2.5 top-2.5 z-10 text-sm ${
                            hearts > 0 ? "gap-1 px-2.5" : "w-10"
                          }`}
                          aria-label="Thả tim"
                        >
                          <HeartMark className="block h-4 w-4" filled={hearts > 0} />
                          {hearts > 0 ? (
                            <span className="tabular-nums text-ink-soft">{hearts}</span>
                          ) : null}
                        </button>
                      ) : null}
                    </article>
                  );
                })}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function splitIntoColumns(items: GalleryItem[], count: number) {
  const columns: GalleryItem[][] = Array.from({ length: count }, () => []);
  items.forEach((item, index) => {
    columns[index % count].push(item);
  });
  return columns;
}
