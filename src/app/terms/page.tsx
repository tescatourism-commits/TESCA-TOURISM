import type { Metadata } from 'next';
import CurvedDivider from '@/components/CurvedDivider';
import { buildBreadcrumbJsonLd, getSiteUrl, safeJsonLd } from '@/lib/seo';
import { SITE } from '@/data/site';

export const metadata: Metadata = {
  title: 'Booking Terms & Conditions | TESCA Tourism',
  description: `Read pricing guidelines, visa assistance disclaimers, and cancellation policies for ${SITE.name} (${SITE.domain}) tour packages.`,
  alternates: { canonical: '/terms' },
  openGraph: {
    type: 'website',
    url: `${getSiteUrl()}/terms`,
    title: 'Booking Terms & Conditions | TESCA Tourism',
    description: `Pricing, visa guidance, and cancellation policies for ${SITE.name} holidays.`,
  },
};

export default function TermsPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: safeJsonLd(
            buildBreadcrumbJsonLd([
              { name: 'Home', path: '/' },
              { name: 'Terms & Conditions', path: '/terms' },
            ])
          ),
        }}
      />
      <section className="pt-32 pb-14 bg-teal-950 text-white">
        <div className="container-ed max-w-3xl space-y-4">
          <span className="eyebrow-dark">Booking Terms</span>
          <h1 className="font-editorial text-4xl sm:text-5xl font-medium text-white">
            Terms &amp; <em className="italic text-amber-400">Conditions</em>
          </h1>
          <p className="text-sm text-white/70">Last updated: December 2026</p>
        </div>
      </section>

      <div className="bg-teal-950">
        <CurvedDivider fill="#faf9f6" variant="wave" />
      </div>

      <article className="py-12 lg:py-16 bg-canvas">
        <div className="container-ed max-w-3xl space-y-5 text-sm sm:text-base leading-relaxed text-ink-soft">
          <p>
            All package prices displayed on {SITE.domain} are starting guide prices per person on twin-sharing basis and vary by travel date, flight availability, hotel category, peak season surcharges (e.g., Christmas, New Year, Diwali), GST, and prevailing TCS regulations.
          </p>
          <p>
            <strong>Visas:</strong> While {SITE.name} and our sister visa desk assist rigorously with document audits and filing for China, Singapore, Dubai, and other destinations, final visa issuance rests solely with the respective embassy, consulate, or immigration authority.
          </p>
          <p>
            <strong>Cancellations &amp; Changes:</strong> Exact cancellation schedules, airline penalties, and refundable deposit terms are shared in writing with every confirmed itinerary quote prior to payment.
          </p>
          <p>
            For full written terms regarding a specific departure, contact{' '}
            <a
              href={`mailto:${SITE.email}`}
              className="font-semibold text-teal-700 underline underline-offset-4"
            >
              {SITE.email}
            </a>{' '}
            or call {SITE.phoneDisplay}.
          </p>
        </div>
      </article>
    </>
  );
}
