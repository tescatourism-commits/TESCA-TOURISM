import type { Metadata } from 'next';
import CurvedDivider from '@/components/CurvedDivider';
import TescaGroupSection from '@/components/TescaGroupSection';
import { SITE } from '@/data/site';

export const metadata: Metadata = {
  title: 'About Us | TESCA Tourism — Surat Since 2005',
  description:
    'Meet TESCA Tourism, the travel wing of the TESCA Group in Surat — built on 20+ years of trusted visa help and global guidance.',
};

export default function AboutPage() {
  return (
    <>
      <section className="pt-32 pb-14 bg-canvas-soft">
        <div className="container-ed grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6 space-y-5">
            <span className="eyebrow">TESCA Group • Since 2005</span>
            <h1 className="font-editorial text-4xl sm:text-6xl font-medium leading-[1.06] text-teal-950">
              Twenty years of trust, now planning <em className="italic text-amber-600">every holiday.</em>
            </h1>
            <p className="text-base leading-relaxed text-ink-soft">
              Started in Surat in 2005, TESCA began by helping thousands of families with study abroad and visa approvals. When families asked us to plan their holidays with the same care and honesty, we started <strong className="text-ink">TESCA Tourism</strong>.
            </p>
            <p className="text-sm sm:text-base leading-relaxed text-ink-muted">
              Today, we plan easy mountain trips to Shimla, Manali, and Kashmir plus smooth world tours to Thailand, Dubai, Singapore, China, and Bali.
            </p>
          </div>
          <div className="lg:col-span-6">
            <div className="aspect-[4/3] overflow-hidden rounded-[2rem] shadow-[0_28px_60px_-24px_rgba(4,32,34,0.22)]">
              <img
                src="/images/family-experience.jpg"
                alt="Family enjoying morning tea in the Himalayas"
                width={800}
                height={600}
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <div className="bg-canvas-soft">
        <CurvedDivider fill="#faf9f6" variant="wave" />
      </div>

      <TescaGroupSection />

      <div className="bg-canvas">
        <CurvedDivider fill="#f2f8f8" variant="arch" />
      </div>

      <section className="py-16 lg:py-20 bg-canvas-soft">
        <div className="container-ed space-y-10">
          <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-teal-950">
            Visit our Surat offices
          </h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {SITE.branches.map((b) => (
              <div
                key={b.name}
                className="rounded-3xl border border-teal-950/10 bg-white p-8 shadow-card space-y-2"
              >
                <h3 className="font-display text-xl font-bold text-teal-950">{b.name}</h3>
                <p className="text-sm text-ink-soft leading-relaxed">{b.address}</p>
                <p className="text-xs font-semibold text-amber-700 pt-1">{b.hours}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
