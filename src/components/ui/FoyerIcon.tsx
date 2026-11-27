import React from 'react';
import { LucideIcon } from 'lucide-react';

export const FoyerMark: React.FC<{ className?: string; tone?: 'dark' | 'light' }> = ({
  className = 'w-7 h-7',
  tone = 'dark',
}) => {
  const stroke = tone === 'dark' ? '#181522' : '#FCFBF7';
  const portalStroke = tone === 'dark' ? '#6842D9' : '#A588FF';
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Outer architectural threshold frame */}
      <rect x="2.5" y="2.5" width="31" height="31" rx="3.5" stroke={stroke} strokeWidth="1.9" />
      {/* Top lintel rule */}
      <line x1="7" y1="7.5" x2="29" y2="7.5" stroke={stroke} strokeOpacity="0.22" strokeWidth="1" />
      {/* Inner recessed portal */}
      <path d="M10.5 33.5V11H25.5V33.5" stroke={portalStroke} strokeWidth="2.1" />
      {/* Perspective ajar door plane in Citron */}
      <path d="M14.5 33.5V14.5L23.5 11.8V33.5H14.5Z" fill="#DDF44A" />
      {/* Focal portal handle */}
      <circle cx="20.5" cy="22.5" r="1.5" fill="#181522" />
    </svg>
  );
};

interface FoyerIconProps {
  icon: LucideIcon;
  variant?: 'violet' | 'citron' | 'ink' | 'neutral';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const FoyerIcon: React.FC<FoyerIconProps> = ({
  icon: Icon,
  variant = 'violet',
  size = 'md',
  className = '',
}) => {
  const sizeCls =
    size === 'sm' ? 'w-8 h-8 rounded-md' : size === 'lg' ? 'w-12 h-12 rounded-xl' : 'w-10 h-10 rounded-lg';
  const iconSize = size === 'sm' ? 'w-4 h-4' : size === 'lg' ? 'w-5 h-5' : 'w-[18px] h-[18px]';

  const variantCls = {
    violet: 'bg-[#F0EBFF] text-[#4E2BC4] border border-[#6842D9]/25',
    citron: 'bg-[#DDF44A] text-[#181522] border border-[#181522]/20',
    ink: 'bg-[#181522] text-[#FCFBF7] border border-[#181522]',
    neutral: 'bg-[#F3F1EE] text-[#181522] border border-[#181522]/15',
  }[variant];

  const tickColor =
    variant === 'ink' ? 'bg-[#DDF44A]' : variant === 'citron' ? 'bg-[#181522]' : 'bg-[#6842D9]';

  return (
    <span
      className={`inline-flex items-center justify-center shrink-0 relative transition-transform duration-200 group-hover:scale-105 ${sizeCls} ${variantCls} ${className}`}
      aria-hidden="true"
    >
      {/* Subtle architectural threshold corner accent */}
      <span className={`absolute top-1 right-1 w-1 h-1 rounded-[1px] opacity-65 ${tickColor}`} />
      <Icon className={iconSize} strokeWidth={1.75} />
    </span>
  );
};

export const ArchitecturalCornerMarks: React.FC<{
  tone?: 'dark' | 'light';
  className?: string;
}> = ({ tone = 'dark', className = '' }) => {
  const borderCls = tone === 'dark' ? 'border-[#181522]/25' : 'border-[#FCFBF7]/25';
  return (
    <div className={`pointer-events-none absolute inset-0 ${className}`} aria-hidden="true">
      <span className={`absolute top-2.5 left-2.5 w-2.5 h-2.5 border-t border-l ${borderCls}`} />
      <span className={`absolute top-2.5 right-2.5 w-2.5 h-2.5 border-t border-r ${borderCls}`} />
      <span className={`absolute bottom-2.5 left-2.5 w-2.5 h-2.5 border-b border-l ${borderCls}`} />
      <span className={`absolute bottom-2.5 right-2.5 w-2.5 h-2.5 border-b border-r ${borderCls}`} />
    </div>
  );
};

export const SectionIndexHeader: React.FC<{
  index: string;
  eyebrow: string;
  title: React.ReactNode;
  subtitle?: string;
  tone?: 'light' | 'dark';
  align?: 'left' | 'center';
  rightSlot?: React.ReactNode;
}> = ({ index, eyebrow, title, subtitle, tone = 'light', align = 'left', rightSlot }) => {
  const eyebrowColor = tone === 'dark' ? 'text-[#DDF44A]' : 'text-[#6842D9]';
  const indexColor = tone === 'dark' ? 'text-[#FCFBF7]/45 border-white/15' : 'text-[#5C5768] border-[#181522]/15';
  const titleColor = tone === 'dark' ? 'text-[#FCFBF7]' : 'text-[#181522]';
  const subColor = tone === 'dark' ? 'text-[#FCFBF7]/75' : 'text-[#433F50]';

  if (align === 'center') {
    return (
      <div className="text-center max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-2.5 text-xs font-semibold tracking-[0.16em] uppercase">
          <span className={`font-mono-tabular px-2 py-0.5 border text-[11px] ${indexColor}`}>{index}</span>
          <span className={eyebrowColor}>{eyebrow}</span>
        </div>
        <h2 className={`font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight mt-3 leading-[1.08] ${titleColor}`}>
          {title}
        </h2>
        {subtitle && <p className={`text-sm sm:text-base mt-3 leading-relaxed ${subColor}`}>{subtitle}</p>}
      </div>
    );
  }

  return (
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
      <div className="max-w-2xl">
        <div className="inline-flex items-center gap-2.5 text-xs font-semibold tracking-[0.16em] uppercase">
          <span className={`font-mono-tabular px-2 py-0.5 border text-[11px] ${indexColor}`}>{index}</span>
          <span className={eyebrowColor}>{eyebrow}</span>
        </div>
        <h2 className={`font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold tracking-tight mt-3 leading-[1.08] ${titleColor}`}>
          {title}
        </h2>
        {subtitle && <p className={`text-sm sm:text-base mt-3 leading-relaxed max-w-xl ${subColor}`}>{subtitle}</p>}
      </div>
      {rightSlot && <div className="shrink-0">{rightSlot}</div>}
    </div>
  );
};
