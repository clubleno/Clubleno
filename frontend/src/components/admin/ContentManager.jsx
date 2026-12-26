import React from 'react';
import { ArrowUp, ArrowDown, Eye, EyeOff, Plus, Trash2, Upload, Globe } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { uploadImageFile } from '../../services/apiAdapter';

export default function ContentManager() {
  const {
    store,
    updateAnnouncement,
    updateSections,
    updateHeroBanners,
    updateBrandStory,
    updateFaqs,
    updateSettings,
    showToast,
  } = useStore();

  const moveSection = (idx, dir) => {
    const next = [...store.sections];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    updateSections(next);
  };

  const toggleSection = (id) => {
    updateSections(
      store.sections.map((s) => (s.id === id ? { ...s, visible: !s.visible } : s))
    );
  };

  const updateBannerField = (id, field, value) => {
    updateHeroBanners(
      store.heroBanners.map((b) => (b.id === id ? { ...b, [field]: value } : b))
    );
  };

  const handleBannerImageUpload = async (id, field, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await uploadImageFile(file, { folderType: 'banner', entityId: id });
    updateBannerField(id, field, url);
    showToast('Banner image uploaded live!');
  };

  const addHeroBanner = () => {
    updateHeroBanners([
      ...store.heroBanners,
      {
        id: `hero-${Date.now()}`,
        badge: 'NEW LAUNCH',
        title: 'FRESH CUSTOM DROP.',
        subtitle: 'Edit this headline, subtitle, and upload your own desktop & mobile photos.',
        ctaText: 'Shop Now',
        ctaTarget: 'catalog',
        secondaryCtaText: '',
        desktopImage: '/images/hero-desktop-1.svg',
        mobileImage: '/images/hero-mobile-1.svg',
      },
    ]);
    showToast('Added new hero slide');
  };

  const deleteBanner = (id) => {
    if (store.heroBanners.length <= 1) return;
    updateHeroBanners(store.heroBanners.filter((b) => b.id !== id));
  };

  const addFaq = () => {
    updateFaqs([
      ...store.faqs,
      {
        id: `faq-${Date.now()}`,
        question: 'New FAQ Question?',
        answer: 'Write the answer here — it updates immediately on your storefront.',
      },
    ]);
  };

  return (
    <div className="space-y-6">
      {/* 1. Announcement Bar */}
      <section className="bg-white rounded-2xl border border-neutral-200 p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-bold text-base text-neutral-950">Top Announcement Bar</h2>
            <p className="text-xs text-neutral-500">
              Toggle promos, festival sales, or free shipping notices live.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer">
            <input
              type="checkbox"
              checked={store.announcement.enabled}
              onChange={(e) => updateAnnouncement({ enabled: e.target.checked })}
              className="accent-leno-red w-4 h-4"
            />
            Visible
          </label>
        </div>

        <div className="grid sm:grid-cols-12 gap-3">
          <div className="sm:col-span-8">
            <label className="block text-xs font-semibold text-neutral-600 mb-1">
              Banner Message
            </label>
            <input
              type="text"
              value={store.announcement.text}
              onChange={(e) => updateAnnouncement({ text: e.target.value })}
              className="w-full px-3.5 py-2 text-sm border border-neutral-200 rounded-xl"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-neutral-600 mb-1">Background</label>
            <input
              type="color"
              value={store.announcement.bgColor}
              onChange={(e) => updateAnnouncement({ bgColor: e.target.value })}
              className="w-full h-10 p-1 border border-neutral-200 rounded-xl cursor-pointer"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-neutral-600 mb-1">Text Color</label>
            <input
              type="color"
              value={store.announcement.textColor}
              onChange={(e) => updateAnnouncement({ textColor: e.target.value })}
              className="w-full h-10 p-1 border border-neutral-200 rounded-xl cursor-pointer"
            />
          </div>
        </div>
      </section>

      {/* 2. Homepage Section Order & Visibility */}
      <section className="bg-white rounded-2xl border border-neutral-200 p-5 sm:p-6 space-y-4">
        <div>
          <h2 className="font-bold text-base text-neutral-950">
            Homepage Section Builder (Reorder & Toggle)
          </h2>
          <p className="text-xs text-neutral-500">
            Control which blocks appear on the Club Leno homepage and in what order.
          </p>
        </div>
        <div className="space-y-2">
          {store.sections.map((sec, idx) => (
            <div
              key={sec.id}
              className="flex items-center justify-between px-4 py-3 rounded-xl border border-neutral-200 bg-neutral-50"
            >
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono text-neutral-400 w-5">{idx + 1}.</span>
                <span className="text-sm font-semibold text-neutral-900">{sec.label}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => moveSection(idx, -1)}
                  disabled={idx === 0}
                  className="p-1.5 rounded-lg bg-white border border-neutral-200 disabled:opacity-30 hover:bg-neutral-100"
                  title="Move Up"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => moveSection(idx, 1)}
                  disabled={idx === store.sections.length - 1}
                  className="p-1.5 rounded-lg bg-white border border-neutral-200 disabled:opacity-30 hover:bg-neutral-100"
                  title="Move Down"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => toggleSection(sec.id)}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold ${
                    sec.visible
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-neutral-200 text-neutral-600'
                  }`}
                >
                  {sec.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  {sec.visible ? 'Shown' : 'Hidden'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Hero Banner Manager (Desktop & Mobile Images) */}
      <section className="bg-white rounded-2xl border border-neutral-200 p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-bold text-base text-neutral-950">
              Hero Banners (Separate Desktop & Mobile Uploads)
            </h2>
            <p className="text-xs text-neutral-500">
              Swap campaign banners and headlines anytime without touching code.
            </p>
          </div>
          <button
            onClick={addHeroBanner}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-leno-black text-white text-xs font-bold"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Slide
          </button>
        </div>

        <div className="space-y-4">
          {store.heroBanners.map((b, i) => (
            <div key={b.id} className="p-4 rounded-2xl border border-neutral-200 bg-neutral-50 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-leno-red">
                  Slide #{i + 1}
                </span>
                {store.heroBanners.length > 1 && (
                  <button
                    onClick={() => deleteBanner(b.id)}
                    className="text-xs text-neutral-500 hover:text-leno-red inline-flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Remove
                  </button>
                )}
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={b.badge}
                  onChange={(e) => updateBannerField(b.id, 'badge', e.target.value)}
                  placeholder="Badge text"
                  className="px-3 py-2 text-xs bg-white border border-neutral-200 rounded-xl"
                />
                <input
                  type="text"
                  value={b.ctaText}
                  onChange={(e) => updateBannerField(b.id, 'ctaText', e.target.value)}
                  placeholder="Button text"
                  className="px-3 py-2 text-xs bg-white border border-neutral-200 rounded-xl"
                />
                <input
                  type="text"
                  value={b.title}
                  onChange={(e) => updateBannerField(b.id, 'title', e.target.value)}
                  placeholder="Main Headline"
                  className="sm:col-span-2 px-3 py-2 text-sm font-semibold bg-white border border-neutral-200 rounded-xl"
                />
                <textarea
                  rows={2}
                  value={b.subtitle}
                  onChange={(e) => updateBannerField(b.id, 'subtitle', e.target.value)}
                  placeholder="Subtitle"
                  className="sm:col-span-2 px-3 py-2 text-xs bg-white border border-neutral-200 rounded-xl"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-3 pt-1">
                <div className="bg-white p-3 rounded-xl border border-neutral-200 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={b.desktopImage}
                      alt="Desktop preview"
                      className="w-16 h-10 rounded object-cover bg-neutral-900 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold">Desktop Banner (16:7)</p>
                      <p className="text-[10px] text-neutral-400 truncate">{b.desktopImage.slice(0, 32)}</p>
                    </div>
                  </div>
                  <label className="px-2.5 py-1.5 rounded-lg bg-neutral-100 hover:bg-neutral-200 text-xs font-semibold cursor-pointer inline-flex items-center gap-1 shrink-0">
                    <Upload className="w-3.5 h-3.5" /> Upload
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleBannerImageUpload(b.id, 'desktopImage', e)}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="bg-white p-3 rounded-xl border border-neutral-200 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={b.mobileImage}
                      alt="Mobile preview"
                      className="w-10 h-12 rounded object-cover bg-neutral-900 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold">Mobile Banner (4:5)</p>
                      <p className="text-[10px] text-neutral-400 truncate">{b.mobileImage.slice(0, 32)}</p>
                    </div>
                  </div>
                  <label className="px-2.5 py-1.5 rounded-lg bg-neutral-100 hover:bg-neutral-200 text-xs font-semibold cursor-pointer inline-flex items-center gap-1 shrink-0">
                    <Upload className="w-3.5 h-3.5" /> Upload
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleBannerImageUpload(b.id, 'mobileImage', e)}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Brand Story & FAQs */}
      <div className="grid lg:grid-cols-2 gap-6">
        <section className="bg-white rounded-2xl border border-neutral-200 p-5 sm:p-6 space-y-3">
          <h2 className="font-bold text-base text-neutral-950">Brand Story / About Section</h2>
          <input
            type="text"
            value={store.brandStory.heading}
            onChange={(e) => updateBrandStory({ heading: e.target.value })}
            className="w-full px-3 py-2 text-sm font-semibold border border-neutral-200 rounded-xl"
          />
          <textarea
            rows={5}
            value={store.brandStory.body}
            onChange={(e) => updateBrandStory({ body: e.target.value })}
            className="w-full px-3 py-2 text-xs border border-neutral-200 rounded-xl leading-relaxed"
          />
        </section>

        <section className="bg-white rounded-2xl border border-neutral-200 p-5 sm:p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-base text-neutral-950">Store FAQs</h2>
            <button
              onClick={addFaq}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-neutral-900 text-white text-xs font-bold"
            >
              <Plus className="w-3.5 h-3.5" /> Add FAQ
            </button>
          </div>
          <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
            {store.faqs.map((faq) => (
              <div key={faq.id} className="p-3 rounded-xl bg-neutral-50 border border-neutral-200 space-y-2">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={faq.question}
                    onChange={(e) =>
                      updateFaqs(
                        store.faqs.map((f) =>
                          f.id === faq.id ? { ...f, question: e.target.value } : f
                        )
                      )
                    }
                    className="flex-1 px-2.5 py-1.5 text-xs font-semibold bg-white border border-neutral-200 rounded-lg"
                  />
                  <button
                    onClick={() => updateFaqs(store.faqs.filter((f) => f.id !== faq.id))}
                    className="text-neutral-400 hover:text-leno-red p-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <textarea
                  rows={2}
                  value={faq.answer}
                  onChange={(e) =>
                    updateFaqs(
                      store.faqs.map((f) =>
                        f.id === faq.id ? { ...f, answer: e.target.value } : f
                      )
                    )
                  }
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-neutral-200 rounded-lg"
                />
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* 5. SEO Metadata Manager */}
      <section className="bg-white rounded-2xl border border-neutral-200 p-5 sm:p-6 space-y-3">
        <div className="flex items-center gap-2">
          <Globe className="w-4 h-4 text-leno-red" />
          <h2 className="font-bold text-base text-neutral-950">SEO & Open Graph Metadata</h2>
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-neutral-600 mb-1">
              Homepage Meta Title (updates browser tab live)
            </label>
            <input
              type="text"
              value={store.settings.seoTitle}
              onChange={(e) => updateSettings({ seoTitle: e.target.value })}
              className="w-full px-3.5 py-2 text-sm border border-neutral-200 rounded-xl"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-neutral-600 mb-1">
              Meta Description
            </label>
            <textarea
              rows={2}
              value={store.settings.seoDescription}
              onChange={(e) => updateSettings({ seoDescription: e.target.value })}
              className="w-full px-3.5 py-2 text-xs border border-neutral-200 rounded-xl"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
