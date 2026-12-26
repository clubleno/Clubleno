import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export default function BrandStoryAndFaq() {
  const { store } = useStore();
  const [openFaq, setOpenFaq] = useState(store.faqs?.[0]?.id || null);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        {/* Left: Brand Story */}
        <div className="lg:col-span-6 space-y-5">
          <p className="text-xs font-bold uppercase tracking-widest text-leno-red">
            Our Story
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-neutral-950 leading-tight">
            {store.brandStory.heading}
          </h2>
          <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
            {store.brandStory.body}
          </p>

          <div className="grid grid-cols-2 gap-3.5 pt-2">
            {(store.brandStory.highlights || []).map((item) => (
              <div
                key={item.label}
                className="p-4 rounded-2xl bg-neutral-50 border border-neutral-200/80"
              >
                <p className="font-display text-xl font-bold text-neutral-950">{item.label}</p>
                <p className="text-xs text-neutral-600 mt-1">{item.caption}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Right: FAQs */}
        <div className="lg:col-span-6 space-y-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-leno-red">
              Support & Sizing
            </p>
            <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-neutral-950 mt-1">
              FREQUENTLY ASKED QUESTIONS
            </h3>
          </div>

          <div className="divide-y divide-neutral-200 border border-neutral-200 rounded-2xl overflow-hidden bg-white">
            {(store.faqs || []).map((faq) => {
              const isOpen = openFaq === faq.id;
              return (
                <div key={faq.id}>
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : faq.id)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-neutral-50 transition"
                  >
                    <span className="text-sm font-semibold text-neutral-900">{faq.question}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-neutral-500 shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm text-neutral-600 leading-relaxed">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
