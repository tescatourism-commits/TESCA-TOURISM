import type { Metadata } from 'next';
import { SITE } from '@/data/site';

export const metadata: Metadata = {
  title: 'Privacy Policy | TESCA Tourism',
};

export default function PrivacyPolicyPage() {
  return (
    <article className="pt-32 pb-20 bg-canvas">
      <div className="container-ed max-w-3xl space-y-6">
        <span className="eyebrow">Legal</span>
        <h1 className="font-editorial text-4xl sm:text-5xl font-medium text-teal-950">
          Privacy Policy
        </h1>
        <p className="text-sm text-ink-muted">Last updated: December 2026</p>

        <div className="space-y-5 text-sm sm:text-base leading-relaxed text-ink-soft">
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
      </div>
    </article>
  );
}
