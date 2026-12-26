import React from 'react';
import { useStore } from './context/StoreContext';
import AnnouncementBar from './components/storefront/AnnouncementBar';
import Navbar from './components/storefront/Navbar';
import HeroSlider from './components/storefront/HeroSlider';
import CollectionsGrid from './components/storefront/CollectionsGrid';
import ProductGrid from './components/storefront/ProductGrid';
import CustomStudioBanner from './components/storefront/CustomStudioBanner';
import BrandStoryAndFaq from './components/storefront/BrandStoryAndFaq';
import Footer from './components/storefront/Footer';
import CartDrawer from './components/storefront/CartDrawer';
import CheckoutModal from './components/storefront/CheckoutModal';
import ProductModal from './components/storefront/ProductModal';
import AdminDashboard from './components/admin/AdminDashboard';

export default function App() {
  const { store, viewMode, toast } = useStore();

  const renderSection = (section) => {
    if (!section.visible) return null;
    switch (section.id) {
      case 'hero':
        return <HeroSlider key={section.id} />;
      case 'collections':
        return <CollectionsGrid key={section.id} />;
      case 'catalog':
        return <ProductGrid key={section.id} />;
      case 'custom-studio':
        return <CustomStudioBanner key={section.id} />;
      case 'story-faq':
        return <BrandStoryAndFaq key={section.id} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-neutral-900">
      {viewMode === 'admin' ? (
        <AdminDashboard />
      ) : (
        <>
          <AnnouncementBar />
          <Navbar />
          <main className="flex-1">
            {store.sections.map((section) => renderSection(section))}
          </main>
          <Footer />
          <CartDrawer />
          <CheckoutModal />
          <ProductModal />
        </>
      )}

      {/* Global Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-[100] animate-bounce">
          <div
            className={`px-4 py-3 rounded-xl shadow-xl text-sm font-medium flex items-center gap-2 border ${
              toast.type === 'info'
                ? 'bg-neutral-900 text-white border-neutral-700'
                : 'bg-leno-black text-white border-leno-red/40'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-leno-red inline-block" />
            {toast.message}
          </div>
        </div>
      )}
    </div>
  );
}
