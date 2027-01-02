import type { Metadata } from 'next';
import CurvedDivider from '@/components/CurvedDivider';
import { buildBreadcrumbJsonLd, getSiteUrl, safeJsonLd } from '@/lib/seo';
import { SITE } from '@/data/site';

export const metadata: Metadata = {
  title: 'Privacy Policy | TESCA Tourism',
  description: `Learn how ${SITE.name} (${SITE.domain}) collects, protects, and uses your trip inquiry and booking details.`,
  alternates: { canonical: '/privacy-policy' },
  openGraph: {
    type: 'website',
    url: `${getSiteUrl()}/privacy-policy`,
    title: 'Privacy Policy | TESCA Tourism',
    description: `Privacy practices for ${SITE.name} trip inquiries and travel bookings.`,
  },
};

export default function PrivacyPolicyPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: safeJsonLd(
            buildBreadcrumbJsonLd([
              { name: 'Home', path: '/' },
              { name: 'Privacy Policy', path: '/privacy-policy' },
            ])
          ),
        }}
      />
      <section className="pt-32 pb-14 bg-teal-950 text-white">
        <div className="container-ed max-w-3xl space-y-4">
          <span className="eyebrow-dark">Legal</span>
          <h1 className="font-editorial text-4xl sm:text-5xl font-medium text-white">
            Privacy <em className="italic text-amber-400">Policy</em>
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
            {SITE.name} ({SITE.domain}) respects your privacy and collects only the details you intentionally submit through our trip inquiry form to prepare custom holiday quotes and assist with bookings.
          </p>
          <p>
            When you submit an inquiry, your validated request is stored securely in our private inquiry database and emailed directly to our Surat travel desk at {SITE.email}. You may also choose to continue the conversation on WhatsApp ({SITE.phoneDisplay}). We never sell or rent your personal information to third-party advertisers.
          </p>
          <p>
            Information shared with our planners during tour bookings, hotel reservations, or visa applications is used strictly to fulfill your travel services, comply with embassy/airline requirements, and communicate itinerary updates.
          </p>
          <p>
            For privacy questions or data deletion requests, please email{' '}
            <a
              href={`mailto:${SITE.email}`}
              className="font-semibold text-teal-700 underline underline-offset-4"
            >
              {SITE.email}
            </a>
            .
          </p>
        </div>
      </article>
    </>
  );
}
