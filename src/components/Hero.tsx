import { appBuild, versionedUrl } from "../lib/supabase";

type HeroProps = {
  onExplore: () => void;
};

const workshopSketch = versionedUrl(`${import.meta.env.BASE_URL}header-workshop-hero.jpg`, appBuild);

export function Hero({ onExplore }: HeroProps) {
  return (
    <section className="hero-stage relative overflow-hidden">
      <div className="relative min-h-[32rem] sm:min-h-[520px] lg:min-h-[620px]">
        <img
          src={workshopSketch}
          alt="Xưởng thủ công ở nhà"
          className="hero-art absolute inset-0 h-full w-full object-cover object-[center_42%] brightness-[1.06] contrast-[1.08] saturate-[1.15]"
        />
        <div className="hero-glow pointer-events-none absolute inset-0" aria-hidden="true" />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[72%] bg-gradient-to-t from-cream via-cream/70 to-transparent sm:h-48 sm:from-cream/95 sm:via-cream/55"
          aria-hidden="true"
        />
        <div className="relative mx-auto flex min-h-[32rem] max-w-[1240px] items-end px-4 pb-8 pt-16 sm:min-h-[520px] sm:px-5 sm:py-10 lg:min-h-[620px] lg:px-8 lg:py-12">
          <IntroCard onExplore={onExplore} />
        </div>
      </div>
    </section>
  );
}

function IntroCard({ onExplore }: { onExplore: () => void }) {
  return (
    <div className="fade-up max-w-lg rounded-[28px] bg-[#fff8ef]/55 p-6 shadow-[0_18px_44px_rgba(58,42,34,0.12)] ring-1 ring-[#f0e0c4]/55 backdrop-blur-[3px] sm:p-8">
      <p className="page-eyebrow mb-3">GIÁNG SINH ẤM ÁP</p>
      <h1 className="font-display text-[2rem] leading-[1.12] text-ink sm:text-5xl">
        Phòng tranh
        <br />
        của Ba
      </h1>
      <p className="mt-3 font-serif text-[15px] leading-7 text-ink-soft sm:mt-4 sm:text-[17px] sm:leading-8">
        Tuyết rơi nhẹ, đèn nhấp nháy — xem lại những món thủ công mùa lễ.
      </p>
      <button
        type="button"
        onClick={onExplore}
        className="hero-cta mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-leaf px-6 py-3 text-[15px] font-medium text-white shadow-[0_8px_20px_rgba(47,158,90,0.28)] transition duration-300 hover:-translate-y-0.5 hover:bg-clay-deep sm:mt-6 sm:w-auto"
      >
        Xem tác phẩm
        <span aria-hidden="true">→</span>
      </button>
    </div>
  );
}
