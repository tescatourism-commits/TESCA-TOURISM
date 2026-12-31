'use client';

import * as DropdownMenu from '@animate-ui/react/primitives/radix-ui/dropdown-menu';
import { Check, ChevronDown } from 'lucide-react';

export interface DropdownOption {
  value: string;
  label: string;
}

export interface AnimatedDropdownProps {
  id?: string;
  ariaLabel?: string;
  value: string;
  onValueChange: (value: string) => void;
  options: DropdownOption[];
  placeholder?: string;
  disabled?: boolean;
  variant?: 'field' | 'finder' | 'compact';
  align?: 'start' | 'center' | 'end';
  className?: string;
}

const TRIGGER_STYLES: Record<NonNullable<AnimatedDropdownProps['variant']>, string> = {
  field:
    'min-h-[46px] w-full rounded-xl border border-teal-950/15 bg-canvas px-4 text-sm font-medium text-ink transition hover:border-teal-600/50 focus-visible:border-teal-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600/15 data-[state=open]:border-teal-600 data-[state=open]:ring-2 data-[state=open]:ring-teal-600/15',
  finder:
    'min-h-[26px] w-full bg-transparent p-0 text-sm font-semibold text-ink focus-visible:outline-none',
  compact:
    'min-h-[42px] min-w-[132px] rounded-xl border border-teal-950/15 bg-canvas px-3 text-xs font-bold uppercase tracking-wider text-teal-950 transition hover:border-teal-600/50 focus-visible:border-teal-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600/15 data-[state=open]:border-teal-600',
};

export default function AnimatedDropdown({
  id,
  ariaLabel,
  value,
  onValueChange,
  options,
  placeholder = 'Select an option',
  disabled = false,
  variant = 'field',
  align = 'start',
  className = '',
}: AnimatedDropdownProps) {
  const selected = options.find((opt) => opt.value === value);

  return (
    <DropdownMenu.Root modal={false}>
      <DropdownMenu.Trigger
        id={id}
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        className={`group inline-flex cursor-pointer items-center justify-between gap-2 text-left disabled:cursor-not-allowed disabled:opacity-60 ${TRIGGER_STYLES[variant]} ${className}`.trim()}
      >
        <span className="truncate">{selected ? selected.label : placeholder}</span>
        <ChevronDown
          className="h-4 w-4 shrink-0 text-teal-700/80 transition-transform duration-200 group-data-[state=open]:rotate-180"
          aria-hidden="true"
        />
      </DropdownMenu.Trigger>

      <DropdownMenu.Portal>
        <DropdownMenu.Content
          sideOffset={6}
          align={align}
          collisionPadding={12}
          className="z-[90] max-h-72 min-w-[max(var(--radix-dropdown-menu-trigger-width),190px)] overflow-y-auto rounded-2xl glass-dropdown p-1.5 outline-none"
        >
          <DropdownMenu.RadioGroup value={value} onValueChange={onValueChange}>
            {options.map((opt) => (
              <DropdownMenu.RadioItem
                key={opt.value}
                value={opt.value}
                className={`relative flex min-h-[40px] cursor-pointer select-none items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-ink outline-none transition-colors data-[highlighted]:bg-teal-50 data-[highlighted]:text-teal-950 focus:bg-teal-50 focus:text-teal-950 ${
                  variant === 'compact' ? 'text-xs font-bold uppercase tracking-wider' : 'font-medium'
                }`}
              >
                <span className="flex h-4 w-4 shrink-0 items-center justify-center text-teal-600">
                  <DropdownMenu.ItemIndicator animation="pop">
                    <Check className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
                  </DropdownMenu.ItemIndicator>
                </span>
                <span className="truncate">{opt.label}</span>
              </DropdownMenu.RadioItem>
            ))}
          </DropdownMenu.RadioGroup>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
