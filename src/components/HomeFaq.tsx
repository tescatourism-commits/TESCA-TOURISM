import { Plus } from 'lucide-react';
import { HOME_FAQS } from '@/data/site';

export default function HomeFaq() {
  return (
    <div className="divide-y divide-teal-950/10 rounded-3xl border border-teal-950/10 bg-white px-6 sm:px-8 shadow-[0_8px_30px_-20px_rgba(4,32,34,0.12)]">
      {HOME_FAQS.map((item, idx) => (
        <details key={item.question} className="group py-5" open={idx === 0}>
          <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-4 text-left font-display text-base sm:text-[17px] font-bold text-teal-950 marker:hidden focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-600 rounded-lg">
            <span>{item.question}</span>
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-teal-950/15 bg-canvas text-teal-700 transition-transform duration-300 group-open:rotate-45 group-open:bg-teal-950 group-open:text-white">
              <Plus className="h-4 w-4" aria-hidden="true" />
            </span>
          </summary>
          <p className="mt-3 sm:pr-10 text-sm sm:text-[15px] leading-relaxed text-ink-soft">
            {item.answer}
          </p>
        </details>
      ))}
    </div>
  );
}
