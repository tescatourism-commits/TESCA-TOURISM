import ScrollReveal from './ScrollReveal';
import { SITE } from '@/data/site';

interface Props {
  className?: string;
}

export default function TescaGroupSection({ className = 'py-16 lg:py-20 bg-canvas' }: Props) {
  return (
    <section className={className}>
      <div className="container-ed space-y-12">
        <ScrollReveal className="max-w-2xl space-y-3">
          <span className="eyebrow">One Family of Services</span>
          <h2 className="font-editorial text-3xl sm:text-5xl font-medium text-teal-950">
            The TESCA Group
          </h2>
        </ScrollReveal>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          <ScrollReveal>
            <div className="flex h-full flex-col justify-between rounded-3xl border-2 border-teal-600 bg-teal-50/40 p-7 space-y-3">
              <div className="space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-teal-700">
                  New Wing
                </span>
                <h3 className="font-editorial text-2xl font-medium text-teal-950">
                  TESCA Tourism
                </h3>
                <p className="text-sm leading-relaxed text-ink-soft">
                  India &amp; world holidays, honeymoons, family tours, office trips, and custom group departures.
                </p>
              </div>
              <p className="pt-2 text-xs font-bold text-amber-700">
                tescatourism.com • {SITE.phoneDisplay}
              </p>
            </div>
          </ScrollReveal>

          <ScrollReveal delay={0.06}>
            <a
              href="https://tescavisa.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-full flex-col justify-between rounded-3xl border border-teal-950/10 bg-white p-7 shadow-card space-y-3 transition hover:-translate-y-1 hover:border-teal-600/40"
            >
              <div className="space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                  Since 2005
                </span>
                <h3 className="font-editorial text-2xl font-medium text-teal-950">
                  TESCA Visa Consultancy
                </h3>
                <p className="text-sm leading-relaxed text-ink-soft">
                  Study abroad admissions, visitor visas, and reliable visa paperwork across major countries.
                </p>
              </div>
              <p className="pt-2 text-xs font-bold text-teal-700">Visit tescavisa.com →</p>
            </a>
          </ScrollReveal>

          <ScrollReveal delay={0.12}>
            <a
              href="https://tesca.co"
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-full flex-col justify-between rounded-3xl border border-teal-950/10 bg-white p-7 shadow-card space-y-3 transition hover:-translate-y-1 hover:border-teal-600/40"
            >
              <div className="space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                  Academy
                </span>
                <h3 className="font-editorial text-2xl font-medium text-teal-950">
                  TESCA Spoken English
                </h3>
                <p className="text-sm leading-relaxed text-ink-soft">
                  IELTS, PTE, and spoken English classes with live speaking practice and certified trainers.
                </p>
              </div>
              <p className="pt-2 text-xs font-bold text-teal-700">Visit tesca.co →</p>
            </a>
          </ScrollReveal>

          <ScrollReveal delay={0.18}>
            <a
              href={SITE.founder.website}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-full flex-col justify-between rounded-3xl border border-teal-950/10 bg-white p-7 shadow-card space-y-3 transition hover:-translate-y-1 hover:border-teal-600/40"
            >
              <div className="space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-800">
                  Founder • Counseling
                </span>
                <h3 className="font-editorial text-2xl font-medium text-teal-950">
                  {SITE.founder.name}
                </h3>
                <p className="text-sm leading-relaxed text-ink-soft">
                  Our founder also provides personal counseling and consultation. Want to know more about him? Visit his website.
                </p>
              </div>
              <p className="pt-2 text-xs font-bold text-amber-800">
                Visit {SITE.founder.websiteLabel} →
              </p>
            </a>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
