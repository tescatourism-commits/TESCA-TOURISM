import WhatsAppIcon from './WhatsAppIcon';
import { buildWhatsAppUrl, SITE } from '@/data/site';

export default function WhatsAppFloat() {
  const waUrl = buildWhatsAppUrl(
    'Hi TESCA Tourism, I am looking to plan a domestic or international tour package.'
  );

  return (
    <a
      href={waUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Chat with TESCA Tourism on WhatsApp at ${SITE.phoneDisplay}`}
      className="fixed bottom-5 right-5 z-40 group flex items-center gap-2.5 rounded-full glass-whatsapp pl-3.5 pr-4 py-3 text-white transition-all duration-300 hover:-translate-y-0.5 hover:brightness-105 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 min-h-[48px]"
    >
      <WhatsAppIcon className="h-[22px] w-[22px] shrink-0" />
      <span className="hidden sm:inline text-xs font-bold tracking-wide">Plan on WhatsApp</span>
    </a>
  );
}
