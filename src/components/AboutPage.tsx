import { LeafMark } from "./LeafMark";

type AboutPageProps = {
  onExplore: () => void;
};

export function AboutPage({ onExplore }: AboutPageProps) {
  return (
    <section className="bg-transparent">
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-5 sm:py-16 lg:px-8 lg:py-24">
        <p className="page-eyebrow">THỦ CÔNG QUÊ NHÀ</p>
        <h1 className="font-display mt-4 text-3xl text-ink sm:text-5xl">Phòng tranh của Ba</h1>
        <p className="mt-5 font-serif text-lg leading-8 italic text-ink-soft sm:mt-6 sm:text-xl">
          Cây dây đồng, thú kẽm nhung, chai tái chế, tranh treo kẹp.
        </p>
        <div className="mt-8 space-y-5 font-serif text-[16px] leading-8 text-ink-soft sm:mt-10">
          <p>
            Đây không phải cửa hàng. Chỉ là nơi để xem lại những món thủ công —
            rừng dây vàng, khay Giáng sinh, hoa vải, đồ làm từ lọ và sợi còn lại.
          </p>
          <p>
            Mỗi tác phẩm làm bằng tay tốn biết bao hộp thuốc lá con mèo, bao nhiêu
            lời Mẹ ý ới xuống ăn cơm, và những đêm mất ngủ để kịp sáng tác.
          </p>
          <p>Để ở đây cho dễ xem, khỏi lẫn trong cuộn ảnh điện thoại.</p>
        </div>
        <div className="mt-10 flex items-center gap-4 rounded-[24px] bg-[#fff8ef]/70 px-4 py-4 ring-1 ring-[#f0e0c4]/80 sm:mt-12 sm:px-5">
          <LeafMark className="h-12 w-12 shrink-0" />
          <p className="font-hand text-xl leading-snug text-script sm:text-2xl">
            Anh Ngọ — hoạ sĩ một tay cầm cọ một tay phì phà điếu thuốc.
          </p>
        </div>
        <button
          type="button"
          onClick={onExplore}
          className="mt-8 min-h-12 w-full rounded-full bg-leaf px-6 py-3 font-medium text-white shadow-[0_8px_20px_rgba(47,158,90,0.24)] transition hover:-translate-y-0.5 hover:bg-clay-deep sm:mt-10 sm:w-auto"
        >
          Xem tác phẩm
        </button>
      </div>
    </section>
  );
}
