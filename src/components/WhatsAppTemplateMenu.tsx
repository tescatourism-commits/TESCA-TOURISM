'use client';

import * as DropdownMenu from '@animate-ui/react/primitives/radix-ui/dropdown-menu';
import { CalendarClock, ChevronDown, MapPin, MessageCircle, PhoneMissed } from 'lucide-react';
import WhatsAppIcon from './WhatsAppIcon';

interface Props {
  name: string;
  phone: string;
  destination: string;
  travelMonth?: string;
}

function getFirstName(fullName: string): string {
  const first = fullName.trim().split(/\s+/)[0] ?? '';
  if (!first) return 'there';
  return first.charAt(0).toUpperCase() + first.slice(1);
}

function buildTemplates(name: string, destination: string, travelMonth?: string) {
  const firstName = getFirstName(name);
  const when = travelMonth ? ` for ${travelMonth}` : '';

  return [
    {
      id: 'missed_call',
      title: 'Missed Call / Follow-up',
      preview: 'Tried calling regarding your trip inquiry...',
      icon: PhoneMissed,
      tone: 'bg-rose-50 text-rose-600 border-rose-100',
      message: `Hi *${firstName}*, this is TESCA Tourism.\n\nWe tried reaching you on your phone regarding your *${destination}* trip inquiry${when}, but could not connect.\n\nPlease let us know a good time to call, or reply right here on WhatsApp!`,
    },
    {
      id: 'office_visit',
      title: 'Office Visit Invitation',
      preview: 'Invite to Simada Naka or Mota Varachha office',
      icon: MapPin,
      tone: 'bg-amber-50 text-amber-700 border-amber-100',
      message: `Hi *${firstName}*, greetings from TESCA Tourism!\n\nWe would love to invite you for a quick 1-on-1 trip planning chat for *${destination}*${when} at our Surat office:\n\n1. 110–112, Royal Arcade, Simada Naka, Surat (395006)\n2. 106–107, Ambika Pinnacle, Lajamni Chowk, Mota Varachha, Surat (394101)\n\nMon – Sat: 10:00 AM – 7:00 PM\n\nLet us know which day & branch works best for you!`,
    },
    {
      id: 'quote_reminder',
      title: 'Trip Quote / Plan Reminder',
      preview: 'Follow up on quote & hotel options',
      icon: CalendarClock,
      tone: 'bg-sky-50 text-sky-700 border-sky-100',
      message: `Hi *${firstName}*, this is TESCA Tourism.\n\nJust checking in regarding your *${destination}* holiday plan${when}. Let us know if you would like updated hotel options, flight pricing, or Jain meal preferences — happy to adjust everything for you!`,
    },
    {
      id: 'direct',
      title: 'Open Blank Chat',
      preview: 'Write your own message on WhatsApp',
      icon: MessageCircle,
      tone: 'bg-emerald-50 text-emerald-700 border-emerald-100',
      message: '',
    },
  ];
}

export default function WhatsAppTemplateMenu({
  name,
  phone,
  destination,
  travelMonth,
}: Props) {
  const digits = phone.replace(/\D/g, '');
  const waBase = `https://wa.me/${digits.length === 10 ? `91${digits}` : digits}`;
  const templates = buildTemplates(name, destination, travelMonth);

  const openTemplate = (message: string) => {
    const url = message ? `${waBase}?text=${encodeURIComponent(message)}` : waBase;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <DropdownMenu.Root modal={false}>
      <DropdownMenu.Trigger
        type="button"
        aria-label={`Send WhatsApp message to ${name}`}
        className="group inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-500 active:scale-[0.97] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
      >
        <WhatsAppIcon className="h-4 w-4 shrink-0" />
        <span>WhatsApp</span>
        <ChevronDown
          className="h-3.5 w-3.5 opacity-80 transition-transform duration-200 group-data-[state=open]:rotate-180"
          aria-hidden="true"
        />
      </DropdownMenu.Trigger>

      <DropdownMenu.Portal>
        <DropdownMenu.Content
          sideOffset={6}
          align="end"
          collisionPadding={12}
          className="z-[95] w-[290px] sm:w-[320px] rounded-2xl glass-dropdown p-2 outline-none"
        >
          <div className="mb-1.5 flex items-center justify-between border-b border-teal-950/8 px-2.5 py-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-ink-muted">
              Quick WhatsApp Templates
            </span>
            <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700 border border-emerald-200">
              wa.me
            </span>
          </div>

          <div className="space-y-1">
            {templates.map((tpl) => {
              const Icon = tpl.icon;
              return (
                <DropdownMenu.Item
                  key={tpl.id}
                  onSelect={() => openTemplate(tpl.message)}
                  className="flex w-full cursor-pointer items-start gap-2.5 rounded-xl p-2.5 text-left outline-none transition data-[highlighted]:bg-emerald-50/85 focus:bg-emerald-50/85"
                >
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${tpl.tone}`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-teal-950">{tpl.title}</span>
                      <span className="text-[10px] font-semibold text-emerald-700 shrink-0">
                        Send ↗
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-ink-muted line-clamp-1">{tpl.preview}</p>
                  </div>
                </DropdownMenu.Item>
              );
            })}
          </div>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
