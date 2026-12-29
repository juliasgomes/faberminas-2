import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FaqItem } from '../types';

interface HomeFaqSectionProps {
  title: string;
  subtitle: string;
  items: FaqItem[];
}

export const HomeFaqSection: React.FC<HomeFaqSectionProps> = ({
  title,
  subtitle,
  items
}) => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  if (!items || items.length === 0) return null;

  return (
    <section
      id="duvidas"
      aria-label={title}
      className="relative overflow-hidden bg-white py-14 sm:py-20 border-b border-slate-200/80"
    >
      <div className="hairline-cyan-soft absolute inset-x-0 top-0 h-px pointer-events-none" />
      <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            {title}
          </h2>
          {subtitle && (
            <p className="text-sm sm:text-base text-slate-600 mt-2.5 leading-relaxed">
              {subtitle}
            </p>
          )}
        </div>

        <div className="divide-y divide-slate-200 border border-slate-200 rounded-2xl overflow-hidden shadow-2xs bg-[#f8fafc]">
          {items.map((faq, idx) => {
            const isOpen = openIndex === idx;
            const panelId = `home-faq-panel-${idx}`;
            return (
              <div key={`${faq.question}-${idx}`} className="bg-[#f8fafc]">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenIndex((prev) => (prev === idx ? null : idx))}
                  className="w-full px-5 sm:px-6 py-4 sm:py-5 flex items-center justify-between gap-4 text-left hover:bg-[#eef5f7]/70 transition cursor-pointer"
                >
                  <span className="font-semibold text-sm sm:text-base text-slate-900">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-[#004d61] shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div
                    id={panelId}
                    className="px-5 sm:px-6 pb-5 pt-2 text-sm sm:text-[15px] text-slate-600 leading-relaxed bg-white border-t border-slate-100"
                  >
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
