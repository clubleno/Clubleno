import React from 'react';
import { useStore } from '../../context/StoreContext';

export default function AnnouncementBar() {
  const { store } = useStore();
  if (!store.announcement?.enabled) return null;

  return (
    <div
      style={{
        backgroundColor: store.announcement.bgColor || '#E60000',
        color: store.announcement.textColor || '#FFFFFF',
      }}
      className="w-full py-2 px-4 text-center text-[11px] sm:text-xs font-semibold tracking-wider uppercase"
    >
      <p className="max-w-7xl mx-auto truncate">{store.announcement.text}</p>
    </div>
  );
}
