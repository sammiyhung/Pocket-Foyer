import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

export interface SelectOption {
  value: string;
  label: string;
  hint?: string;
}

interface CustomSelectProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  className?: string;
  id?: string;
  disabled?: boolean;
}

export const CustomSelect: React.FC<CustomSelectProps> = ({
  label,
  value,
  onChange,
  options,
  placeholder = 'Select an option',
  className = '',
  id,
  disabled = false,
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const selected = options.find((o) => o.value === value);

  useEffect(() => {
    const handleOutside = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('pointerdown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  return (
    <div ref={containerRef} className={`relative min-w-0 ${className}`}>
      {label && (
        <label htmlFor={id} className="block text-xs font-medium text-[#181522] mb-1.5">
          {label}
        </label>
      )}
      <button
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => !disabled && setOpen((prev) => !prev)}
        className={`w-full min-h-[44px] sm:min-h-[42px] px-3.5 py-2 rounded-lg border text-left text-base sm:text-sm flex items-center justify-between gap-2 transition-colors ${
          disabled
            ? 'bg-[#F3F1EE] text-[#5C5768] border-[#181522]/10 cursor-not-allowed'
            : open
            ? 'bg-white border-[#6842D9] ring-2 ring-[#6842D9]/15 text-[#181522]'
            : 'bg-white border-[#181522]/15 hover:border-[#181522]/35 text-[#181522]'
        }`}
      >
        <span className="truncate">{selected ? selected.label : placeholder}</span>
        <ChevronDown
          className={`w-4 h-4 text-[#5C5768] shrink-0 transition-transform duration-150 ${
            open ? 'rotate-180 text-[#6842D9]' : ''
          }`}
        />
      </button>

      {open && (
        <ul
          role="listbox"
          className="absolute z-40 mt-1.5 w-full max-w-full max-h-64 overflow-y-auto pf-scroll bg-white border border-[#181522]/15 rounded-xl shadow-lg py-1.5"
        >
          {options.map((opt) => {
            const active = opt.value === value;
            return (
              <li key={opt.value}>
                <button
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={`w-full min-h-[44px] sm:min-h-[38px] px-3.5 py-2.5 sm:py-2 text-left text-sm flex items-center justify-between gap-3 transition-colors ${
                    active
                      ? 'bg-[#F0EBFF] text-[#39216F] font-medium'
                      : 'text-[#181522] hover:bg-[#F3F1EE]'
                  }`}
                >
                  <span className="truncate">
                    {opt.label}
                    {opt.hint && <span className="block text-xs text-[#5C5768] font-normal">{opt.hint}</span>}
                  </span>
                  {active && <Check className="w-4 h-4 text-[#6842D9] shrink-0" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};
