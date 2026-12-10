import { appBuild, versionedUrl } from "../lib/supabase";
import type { GalleryItem } from "../data/gallery";
import { ActivityBelt } from "./ActivityBelt";
import { ChristmasGarland } from "./ChristmasDecor";
import { PersonMark } from "./PersonMark";

export type PageId = "home" | "gallery" | "stats" | "about";
export type AppPage = PageId | "analytics" | "upload";

type HeaderProps = {
  page: AppPage;
  admin?: boolean;
  items?: GalleryItem[];
  onNavigate: (page: PageId) => void;
  onAdmin: () => void;
  onSelectPhoto?: (item: GalleryItem) => void;
};

const navItems: { id: PageId; label: string }[] = [
  { id: "home", label: "Trang chủ" },
  { id: "gallery", label: "Tác phẩm" },
  { id: "stats", label: "Thống kê" },
  { id: "about", label: "Giới thiệu" },
];

export function Header({
  page,
  admin = false,
  items = [],
  onNavigate,
  onAdmin,
  onSelectPhoto,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#f0e0c4]/90 bg-[#fff8ef]/88 pt-[env(safe-area-inset-top)] backdrop-blur-md">
      <div className="mx-auto max-w-[1240px] px-4 py-3 sm:px-5 sm:py-3.5 lg:px-8">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onNavigate("home")}
            className="flex min-w-0 items-center gap-2.5 text-left"
          >
            <img
              src={versionedUrl(`${import.meta.env.BASE_URL}craven-pack-sketch.png`, appBuild)}
              alt=""
              className="h-10 w-auto shrink-0 sm:h-11"
            />
            <span className="min-w-0 leading-none">
              <span className="font-script block text-[21px] leading-tight text-ink sm:text-[28px] lg:text-[32px]">
                Phòng tranh của Ba
              </span>
              <span className="mt-1 block font-serif text-[11px] tracking-[0.08em] text-ink-soft sm:text-[12px] sm:tracking-[0.14em]">
                Giáng sinh quê nhà
              </span>
            </span>
          </button>

          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <nav className="hidden items-center gap-0.5 sm:flex">
              {navItems.map((item) => (
                <NavButton
                  key={item.id}
                  item={item}
                  active={page === item.id}
                  onNavigate={onNavigate}
                />
              ))}
            </nav>
            {onSelectPhoto ? <ActivityBelt items={items} onSelect={onSelectPhoto} /> : null}
            <button
              type="button"
              onClick={onAdmin}
              aria-label={admin ? "Thoát admin" : "Admin"}
              className={`grid h-11 w-11 place-items-center rounded-full transition ${
                admin ? "bg-leaf text-white shadow-[0_6px_16px_rgba(47,158,90,0.28)]" : "text-ink-soft hover:bg-sand/70"
              }`}
            >
              <PersonMark className="h-6 w-6" />
            </button>
          </div>
        </div>

        <nav className="mt-2.5 flex items-center gap-0.5 sm:hidden">
          {navItems.map((item) => (
            <NavButton
              key={item.id}
              item={item}
              active={page === item.id}
              onNavigate={onNavigate}
              compact
            />
          ))}
        </nav>
      </div>
      <ChristmasGarland />
    </header>
  );
}

function NavButton({
  item,
  active,
  onNavigate,
  compact = false,
}: {
  item: { id: PageId; label: string };
  active: boolean;
  onNavigate: (page: PageId) => void;
  compact?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={() => onNavigate(item.id)}
      data-active={active}
      className={`nav-pill flex-1 text-[13px] tracking-wide sm:flex-none sm:text-[14px] ${
        compact ? "px-1" : ""
      } ${active ? "text-ink" : "text-ink-soft"}`}
    >
      {item.label}
    </button>
  );
}
